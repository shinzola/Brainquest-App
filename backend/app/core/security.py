from datetime import datetime, timedelta, timezone
import time
import uuid

import bcrypt
import jwt

from app.core.config import settings


_blacklist: dict[str, float] = {}


def hash_password(password: str) -> str:
    """Gera o hash bcrypt da senha (com salt aleatório)."""
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    """Compara a senha informada com o hash armazenado."""
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
    except ValueError:
        return False


def create_access_token(subject: str | int, expires_minutes: int | None = None) -> str:
    """Cria um token JWT de acesso (curta duração)."""
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=expires_minutes or settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(subject),
        "exp": expire,
        "iat": now,
        "nbf": now,
        "jti": str(uuid.uuid4()),
        "iss": settings.JWT_ISSUER,
        "aud": settings.JWT_AUDIENCE,
        "type": "access",
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def create_refresh_token(subject: str | int, expires_days: int | None = None) -> str:
    """Cria um token JWT de refresh (longa duração)."""
    expire = datetime.now(timezone.utc) + timedelta(
        days=expires_days or settings.REFRESH_TOKEN_EXPIRE_DAYS
    )
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(subject),
        "exp": expire,
        "iat": now,
        "nbf": now,
        "jti": str(uuid.uuid4()),
        "iss": settings.JWT_ISSUER,
        "aud": settings.JWT_AUDIENCE,
        "type": "refresh",
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_access_token(token: str) -> dict:
    """Decodifica e valida o token de acesso."""
    payload = jwt.decode(
        token,
        settings.SECRET_KEY,
        algorithms=[settings.JWT_ALGORITHM],
        issuer=settings.JWT_ISSUER,
        audience=settings.JWT_AUDIENCE,
        leeway=30,
    )
    token_type = payload.get("type")
    if token_type != "access":
        raise jwt.InvalidTokenError("Tipo de token invalido")
    jti = payload.get("jti")
    if jti and is_revoked(jti):
        raise jwt.InvalidTokenError("Token revogado")
    return payload


def decode_refresh_token(token: str) -> dict:
    """Decodifica e valida o token de refresh."""
    payload = jwt.decode(
        token,
        settings.SECRET_KEY,
        algorithms=[settings.JWT_ALGORITHM],
        issuer=settings.JWT_ISSUER,
        audience=settings.JWT_AUDIENCE,
        leeway=30,
    )
    token_type = payload.get("type")
    if token_type != "refresh":
        raise jwt.InvalidTokenError("Tipo de token invalido")
    jti = payload.get("jti")
    if jti and is_revoked(jti):
        raise jwt.InvalidTokenError("Token revogado")
    return payload


def revoke_token(jti: str, exp: int | float | None = None) -> None:
    """Adiciona o jti à blacklist até sua expiração."""
    if exp is None:
        ttl = settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    else:
        ttl = max(int(exp - time.time()), 0)
    _blacklist[jti] = time.time() + ttl
    _cleanup_blacklist()


def is_revoked(jti: str) -> bool:
    """Verifica se o jti está na blacklist."""
    _cleanup_blacklist()
    return jti in _blacklist


def _cleanup_blacklist() -> None:
    """Remove entradas expiradas da blacklist."""
    now = time.time()
    expired = [jti for jti, exp_at in _blacklist.items() if exp_at <= now]
    for jti in expired:
        del _blacklist[jti]
