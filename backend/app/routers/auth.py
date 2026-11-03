import jwt
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.achievements import get_equipped_title
from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_access_token,
    decode_refresh_token,
    hash_password,
    revoke_token,
    verify_password,
)
from app.core.xp import compute_level
from app.database import get_db
from app.models.user import Profile, User
from app.schemas.user import ProfileSetupIn, ProfileUpdateIn, RefreshTokenIn, ThemeUpdateIn, TokenResponse, UserLogin, UserOut, UserRegister

router = APIRouter(prefix="/auth", tags=["Autenticação"])


def set_auth_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/",
    )


def clear_auth_cookies(response: Response) -> None:
    response.delete_cookie(key="access_token", path="/")
    response.delete_cookie(key="refresh_token", path="/")


def user_to_user_out(user: User, db: Session | None = None) -> UserOut:
    title = None
    if db is not None:
        title = get_equipped_title(user.id, db)
    return UserOut(
        id=user.id,
        username=user.profile.username,
        email=user.email,
        role=user.role,
        created_at=user.created_at,
        xp=user.profile.total_xp,
        level=compute_level(user.profile.total_xp),
        streak_days=user.profile.current_streak,
        avatar_seed=user.profile.avatar_seed,
        preferred_language=user.profile.preferred_language,
        onboarding_completed=bool(
            user.profile.preferred_language and user.profile.avatar_seed != "pixel_default"
        ),
        title=title,
        theme_preference=user.profile.theme_preference,
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(data: UserRegister, response: Response, db: Session = Depends(get_db)):
    """Cadastra um novo usuário e define cookies httpOnly."""
    if data.role == "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Conta de administrador não pode ser criada publicamente.",
        )
    email = data.email.lower()
    if db.scalar(select(User.id).where(User.email == email)) is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="E-mail já está em uso.")
    if db.scalar(select(Profile.id).where(Profile.username == data.username)) is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Nome de usuário já está em uso.")

    user = User(
        email=email,
        password_hash=hash_password(data.password),
        role=data.role,
        profile=Profile(username=data.username),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    access = create_access_token(user.id)
    refresh = create_refresh_token(user.id)
    set_auth_cookies(response, access, refresh)
    return TokenResponse(
        access_token=access,
        refresh_token=refresh,
        user=user_to_user_out(user, db),
    )


@router.post("/login", response_model=TokenResponse)
def login(data: UserLogin, response: Response, db: Session = Depends(get_db)):
    """Autentica o usuário e define cookies httpOnly."""
    user = db.scalar(
        select(User).options(joinedload(User.profile)).where(User.email == data.email.lower())
    )
    if not user or not user.is_active or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="E-mail ou senha inválidos.")
    access = create_access_token(user.id)
    refresh = create_refresh_token(user.id)
    set_auth_cookies(response, access, refresh)
    return TokenResponse(
        access_token=access,
        refresh_token=refresh,
        user=user_to_user_out(user, db),
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh_token(
    request: Request,
    response: Response,
    data: RefreshTokenIn | None = None,
    db: Session = Depends(get_db),
):
    """Renova os cookies httpOnly usando o refresh token do cookie ou do body."""
    refresh = request.cookies.get("refresh_token")
    if not refresh and data is not None:
        refresh = data.refresh_token
    if not refresh:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token não encontrado.",
        )
    try:
        payload = decode_refresh_token(refresh)
        user_id = int(payload.get("sub"))
    except (jwt.PyJWTError, TypeError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token inválido ou expirado.",
        )
    user = db.scalar(select(User).options(joinedload(User.profile)).where(User.id == user_id))
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuário inválido.",
        )
    revoke_token(payload.get("jti", ""), payload.get("exp"))
    new_access = create_access_token(user.id)
    new_refresh = create_refresh_token(user.id)
    set_auth_cookies(response, new_access, new_refresh)
    return TokenResponse(
        access_token=new_access,
        refresh_token=new_refresh,
        user=user_to_user_out(user, db),
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(request: Request, response: Response):
    """Revoga o token e limpa os cookies httpOnly."""
    token = request.cookies.get("access_token")
    if token:
        try:
            payload = decode_access_token(token)
            revoke_token(payload.get("jti", ""), payload.get("exp"))
        except jwt.PyJWTError:
            pass
    clear_auth_cookies(response)
    return None


def get_current_user(
    request: Request,
    db: Session = Depends(get_db),
) -> User:
    """Dependência que valida o JWT do cookie (ou header Authorization) e retorna o usuário."""
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token inválido ou expirado.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise unauthorized
    try:
        payload = decode_access_token(token)
        user_id = int(payload.get("sub"))
    except (jwt.PyJWTError, TypeError, ValueError):
        raise unauthorized
    user = db.scalar(select(User).options(joinedload(User.profile)).where(User.id == user_id))
    if user is None or not user.is_active:
        raise unauthorized
    return user


@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Retorna os dados do usuário autenticado."""
    return user_to_user_out(current_user, db)


@router.patch("/profile/setup", response_model=UserOut)
def profile_setup(
    data: ProfileSetupIn, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    """Define o avatar e a linguagem preferida, concluindo o cadastro."""
    current_user.profile.avatar_seed = data.avatar_seed
    current_user.profile.preferred_language = data.preferred_language
    db.commit()
    db.refresh(current_user)
    return user_to_user_out(current_user, db)


@router.patch("/profile/update", response_model=UserOut)
def profile_update(
    data: ProfileUpdateIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if data.username is not None:
        existing = db.scalar(
            select(Profile.id).where(Profile.username == data.username, Profile.user_id != current_user.id)
        )
        if existing is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Nome de usuário já esta em uso.")
        current_user.profile.username = data.username

    if data.email is not None:
        existing = db.scalar(
            select(User.id).where(User.email == data.email.lower(), User.id != current_user.id)
        )
        if existing is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="E-mail já esta em uso.")
        current_user.email = data.email.lower()

    if data.password is not None:
        current_user.password_hash = hash_password(data.password)

    if data.avatar_seed is not None:
        current_user.profile.avatar_seed = data.avatar_seed

    if data.full_name is not None:
        current_user.profile.full_name = data.full_name

    if data.preferred_language is not None:
        current_user.profile.preferred_language = data.preferred_language

    if data.theme_preference is not None:
        current_user.profile.theme_preference = data.theme_preference

    db.commit()
    db.refresh(current_user)
    return user_to_user_out(current_user, db)


@router.patch("/profile/theme", response_model=UserOut)
def update_theme(
    data: ThemeUpdateIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    current_user.profile.theme_preference = data.theme_preference
    db.commit()
    db.refresh(current_user)
    return user_to_user_out(current_user, db)
