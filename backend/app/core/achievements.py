from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.achievement import Achievement, UserAchievement
from app.models.classroom import Classroom, ClassroomMember, Exercise, Submission
from app.models.track import TrackProgress
from app.models.user import Profile, User

ACHIEVEMENTS_SEED = [
    {
        "code": "first_solve",
        "title": "Primeiros Passos",
        "description": "Resolva seu primeiro exercicio.",
        "icon": "trophy_bronze",
        "category": "exercises",
        "requirement_type": "exercises_solved",
        "requirement_value": 1,
        "title_name": "Iniciante",
    },
    {
        "code": "five_solves",
        "title": "Aquecendo os Motores",
        "description": "Resolva 5 exercicios diferentes.",
        "icon": "trophy_silver",
        "category": "exercises",
        "requirement_type": "exercises_solved",
        "requirement_value": 5,
        "title_name": "Aprendiz",
    },
    {
        "code": "fifteen_solves",
        "title": "Maratonista",
        "description": "Resolva 15 exercicios diferentes.",
        "icon": "trophy_gold",
        "category": "exercises",
        "requirement_type": "exercises_solved",
        "requirement_value": 15,
        "title_name": "Programador",
    },
    {
        "code": "thirty_solves",
        "title": "Mestre do Codigo",
        "description": "Resolva 30 exercicios diferentes.",
        "icon": "crown",
        "category": "exercises",
        "requirement_type": "exercises_solved",
        "requirement_value": 30,
        "title_name": "Mestre do Codigo",
    },
    {
        "code": "xp_100",
        "title": "Faisca de XP",
        "description": "Acumule 100 XP no total.",
        "icon": "spark",
        "category": "xp",
        "requirement_type": "total_xp",
        "requirement_value": 100,
        "title_name": "Faisca",
    },
    {
        "code": "xp_500",
        "title": "Chama de Conhecimento",
        "description": "Acumule 500 XP no total.",
        "icon": "flame",
        "category": "xp",
        "requirement_type": "total_xp",
        "requirement_value": 500,
        "title_name": "Chama",
    },
    {
        "code": "xp_1500",
        "title": "Fogo Eterno",
        "description": "Acumule 1500 XP no total.",
        "icon": "inferno",
        "category": "xp",
        "requirement_type": "total_xp",
        "requirement_value": 1500,
        "title_name": "Lenda",
    },
    {
        "code": "streak_3",
        "title": "Sequencia Iniciante",
        "description": "Mantenha um streak de 3 dias.",
        "icon": "streak_bronze",
        "category": "streak",
        "requirement_type": "max_streak",
        "requirement_value": 3,
        "title_name": "Constante",
    },
    {
        "code": "streak_7",
        "title": "Dedicado",
        "description": "Mantenha um streak de 7 dias.",
        "icon": "streak_silver",
        "category": "streak",
        "requirement_type": "max_streak",
        "requirement_value": 7,
        "title_name": "Dedicado",
    },
    {
        "code": "streak_15",
        "title": "Imparavel",
        "description": "Mantenha um streak de 15 dias.",
        "icon": "streak_gold",
        "category": "streak",
        "requirement_type": "max_streak",
        "requirement_value": 15,
        "title_name": "Imparavel",
    },
    {
        "code": "social_join",
        "title": "Social",
        "description": "Entre em uma sala de aula.",
        "icon": "handshake",
        "category": "social",
        "requirement_type": "classrooms_joined",
        "requirement_value": 1,
        "title_name": "Social",
    },
    {
        "code": "ten_submissions",
        "title": "Persistente",
        "description": "Faca 10 submissoes no total.",
        "icon": "effort",
        "category": "special",
        "requirement_type": "total_submissions",
        "requirement_value": 10,
        "title_name": "Persistente",
    },
    {
        "code": "fifty_submissions",
        "title": "Esforcado",
        "description": "Faca 50 submissoes no total.",
        "icon": "effort",
        "category": "special",
        "requirement_type": "total_submissions",
        "requirement_value": 50,
        "title_name": "Esforcado",
    },
    {
        "code": "hundred_submissions",
        "title": "Insuperavel",
        "description": "Faca 100 submissoes no total.",
        "icon": "effort",
        "category": "special",
        "requirement_type": "total_submissions",
        "requirement_value": 100,
        "title_name": "Insuperavel",
    },
    {
        "code": "fifty_solves",
        "title": "Veterano",
        "description": "Resolva 50 exercicios diferentes.",
        "icon": "trophy_gold",
        "category": "exercises",
        "requirement_type": "exercises_solved",
        "requirement_value": 50,
        "title_name": "Veterano",
    },
    {
        "code": "hundred_solves",
        "title": "Lendario",
        "description": "Resolva 100 exercicios diferentes.",
        "icon": "crown",
        "category": "exercises",
        "requirement_type": "exercises_solved",
        "requirement_value": 100,
        "title_name": "Lendario",
    },
    {
        "code": "xp_3000",
        "title": "Mito Programador",
        "description": "Acumule 3000 XP no total.",
        "icon": "inferno",
        "category": "xp",
        "requirement_type": "total_xp",
        "requirement_value": 3000,
        "title_name": "Mito",
    },
    {
        "code": "xp_5000",
        "title": "Deus do Codigo",
        "description": "Acumule 5000 XP no total.",
        "icon": "inferno",
        "category": "xp",
        "requirement_type": "total_xp",
        "requirement_value": 5000,
        "title_name": "Deus do Codigo",
    },
    {
        "code": "streak_30",
        "title": "Incansavel",
        "description": "Mantenha um streak de 30 dias.",
        "icon": "streak_gold",
        "category": "streak",
        "requirement_type": "max_streak",
        "requirement_value": 30,
        "title_name": "Incansavel",
    },
    {
        "code": "streak_60",
        "title": "Ritual Diario",
        "description": "Mantenha um streak de 60 dias.",
        "icon": "flame",
        "category": "streak",
        "requirement_type": "max_streak",
        "requirement_value": 60,
        "title_name": "Lenda Viva",
    },
    {
        "code": "join_three_classrooms",
        "title": "Networking",
        "description": "Entre em 3 salas de aula.",
        "icon": "handshake",
        "category": "social",
        "requirement_type": "classrooms_joined",
        "requirement_value": 3,
        "title_name": "Networking",
    },
    {
        "code": "create_classroom",
        "title": "Lider",
        "description": "Crie a sua primeira sala de aula.",
        "icon": "crown",
        "category": "social",
        "requirement_type": "classrooms_created",
        "requirement_value": 1,
        "title_name": "Lider",
    },
    {
        "code": "first_try_five",
        "title": "Precisao",
        "description": "Resolva 5 exercicios corretos de primeira.",
        "icon": "spark",
        "category": "special",
        "requirement_type": "first_try_correct",
        "requirement_value": 5,
        "title_name": "Preciso",
    },
    {
        "code": "quiz_ten",
        "title": "Quizmaster",
        "description": "Resolva 10 exercicios de quiz.",
        "icon": "spark",
        "category": "special",
        "requirement_type": "quiz_solved",
        "requirement_value": 10,
        "title_name": "Quizmaster",
    },
    {
        "code": "code_ten",
        "title": "Desenvolvedor",
        "description": "Resolva 10 exercicios de codigo.",
        "icon": "flame",
        "category": "special",
        "requirement_type": "code_solved",
        "requirement_value": 10,
        "title_name": "Desenvolvedor",
    },
    {
        "code": "first_track_complete",
        "title": "Primeira Trilha",
        "description": "Conclua a sua primeira trilha completa.",
        "icon": "trophy_silver",
        "category": "special",
        "requirement_type": "tracks_completed",
        "requirement_value": 1,
        "title_name": "Explorador",
    },
    {
        "code": "three_tracks_complete",
        "title": "Aventureiro",
        "description": "Conclua 3 trilhas completas.",
        "icon": "trophy_gold",
        "category": "special",
        "requirement_type": "tracks_completed",
        "requirement_value": 3,
        "title_name": "Aventureiro",
    },
    {
        "code": "all_tracks_complete",
        "title": "Mestre das Trilhas",
        "description": "Conclua todas as 6 trilhas.",
        "icon": "crown",
        "category": "special",
        "requirement_type": "tracks_completed",
        "requirement_value": 6,
        "title_name": "Mestre das Trilhas",
    },
]


def ensure_achievements_seeded(db: Session) -> None:
    existing_count = db.scalar(select(func.count()).select_from(Achievement)) or 0
    if existing_count >= len(ACHIEVEMENTS_SEED):
        return
    existing_codes = set(
        db.scalars(select(Achievement.code)).all()
    )
    for data in ACHIEVEMENTS_SEED:
        if data["code"] not in existing_codes:
            db.add(Achievement(**data))
    db.commit()


def _get_user_stats(user_id: int, db: Session) -> dict:
    profile = db.scalar(select(Profile).where(Profile.user_id == user_id))
    total_xp = profile.total_xp if profile else 0
    max_streak = profile.max_streak if profile else 0

    exercises_solved = db.scalar(
        select(func.count(func.distinct(Submission.exercise_id))).where(
            Submission.user_id == user_id,
            Submission.status == "CORRECT",
        )
    ) or 0

    total_submissions = db.scalar(
        select(func.count()).select_from(Submission).where(Submission.user_id == user_id)
    ) or 0

    classrooms_joined = db.scalar(
        select(func.count()).select_from(ClassroomMember).where(ClassroomMember.user_id == user_id)
    ) or 0

    classrooms_created = db.scalar(
        select(func.count()).select_from(Classroom).where(Classroom.teacher_id == user_id)
    ) or 0

    by_type = dict(db.execute(
        select(Exercise.type, func.count(func.distinct(Submission.exercise_id)))
        .join(Exercise, Exercise.id == Submission.exercise_id)
        .where(Submission.user_id == user_id, Submission.status == "CORRECT")
        .group_by(Exercise.type)
    ).all())
    quiz_solved = by_type.get("quiz", 0)
    code_solved = by_type.get("code", 0)

    first_try_correct = 0
    first_submissions = db.execute(
        select(Submission.exercise_id, func.min(Submission.id))
        .where(Submission.user_id == user_id)
        .group_by(Submission.exercise_id)
    ).all()
    for exercise_id, first_id in first_submissions:
        first = db.get(Submission, first_id)
        if first is not None and first.status == "CORRECT":
            first_try_correct += 1

    tracks_completed = 0
    from app.routers.tracks import list_track_meta
    track_meta = list_track_meta(db)
    track_counts = db.execute(
        select(TrackProgress.track_slug, func.count())
        .where(TrackProgress.user_id == user_id)
        .group_by(TrackProgress.track_slug)
    ).all()
    for slug, count in track_counts:
        meta = next((t for t in track_meta if t["slug"] == slug), None)
        if meta is not None and count >= meta["lessons_count"]:
            tracks_completed += 1

    return {
        "exercises_solved": exercises_solved,
        "total_xp": total_xp,
        "max_streak": max_streak,
        "total_submissions": total_submissions,
        "classrooms_joined": classrooms_joined,
        "classrooms_created": classrooms_created,
        "quiz_solved": quiz_solved,
        "code_solved": code_solved,
        "first_try_correct": first_try_correct,
        "tracks_completed": tracks_completed,
    }


def check_and_unlock(user_id: int, db: Session) -> list[Achievement]:
    ensure_achievements_seeded(db)
    stats = _get_user_stats(user_id, db)

    unlocked_codes = set(
        db.scalars(
            select(Achievement.code)
            .join(UserAchievement, UserAchievement.achievement_id == Achievement.id)
            .where(UserAchievement.user_id == user_id)
        ).all()
    )

    all_achievements = db.scalars(select(Achievement)).all()
    newly_unlocked = []

    for ach in all_achievements:
        if ach.code in unlocked_codes:
            continue
        current_value = stats.get(ach.requirement_type, 0)
        if current_value >= ach.requirement_value:
            db.add(UserAchievement(user_id=user_id, achievement_id=ach.id))
            newly_unlocked.append(ach)

    if newly_unlocked:
        db.commit()

    return newly_unlocked


def get_equipped_title(user_id: int, db: Session) -> str | None:
    row = db.scalar(
        select(Achievement.title_name)
        .join(UserAchievement, UserAchievement.achievement_id == Achievement.id)
        .where(UserAchievement.user_id == user_id, UserAchievement.is_equipped == True)
    )
    return row
