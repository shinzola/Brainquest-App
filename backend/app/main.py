from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import achievements, auth, classrooms, code, perfis, ranking, stats, tracks, usuarios

app = FastAPI(
    title="BrainQuest API",
    description="API da plataforma web gamificada para ensino de lógica de programação.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(classrooms.router)
app.include_router(code.router)
app.include_router(usuarios.router)
app.include_router(perfis.router)
app.include_router(ranking.router)
app.include_router(stats.router)
app.include_router(achievements.router)
app.include_router(tracks.router)


@app.on_event("startup")
def seed_defaults():
    from app.core.achievements import ensure_achievements_seeded
    from app.core.tracks_seed import ensure_tracks_seeded
    from app.database import SessionLocal
    db = SessionLocal()
    try:
        ensure_achievements_seeded(db)
        ensure_tracks_seeded(db)
    finally:
        db.close()


@app.get("/", tags=["Status"])
def root():
    return {"status": "ok", "app": "BrainQuest API"}
