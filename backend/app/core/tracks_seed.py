from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.track import Trilha

DEFAULT_TRACKS = [
    {"slug": "lógica-basica", "title": "Lógica Basica", "difficulty": "INICIANTE", "xp_total": 400, "order": 1},
    {"slug": "condicionais", "title": "Condicionais", "difficulty": "INICIANTE", "xp_total": 300, "order": 2},
    {"slug": "lacos-repetição", "title": "Lacos de Repetição", "difficulty": "INTERMEDIARIO", "xp_total": 500, "order": 3},
    {"slug": "funcoes", "title": "Funcoes e Abstracao", "difficulty": "INTERMEDIARIO", "xp_total": 350, "order": 4},
    {"slug": "arrays-listas", "title": "Arrays e Listas", "difficulty": "AVANCADO", "xp_total": 450, "order": 5},
    {"slug": "algoritmos-classicos", "title": "Algoritmos Classicos", "difficulty": "AVANCADO", "xp_total": 600, "order": 6},
]


def ensure_tracks_seeded(db: Session) -> None:
    count = db.scalar(select(func.count()).select_from(Trilha)) or 0
    if count >= len(DEFAULT_TRACKS):
        return
    for meta in DEFAULT_TRACKS:
        target = db.scalar(
            select(Trilha.id).where(Trilha.slug == meta["slug"], Trilha.is_default.is_(True))
        )
        if target is not None:
            continue
        db.add(
            Trilha(
                slug=meta["slug"],
                title=meta["title"],
                difficulty=meta["difficulty"],
                xp_total=meta["xp_total"],
                order=meta["order"],
                is_default=True,
                teacher_id=None,
                content=None,
            )
        )
    db.commit()
