from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.classroom import Submission
from app.models.track import TrackProgress
from app.models.user import User
from app.routers.auth import get_current_user
from app.routers.tracks import list_track_meta
from app.schemas.stats import (
    CategoryStat,
    DailyStat,
    DifficultyStat,
    Insight,
    StatsOut,
    StatusStat,
    TrackStat,
    TypeAccuracy,
)

router = APIRouter(prefix="/stats", tags=["Estatisticas"])

WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sab", "Dom"]


TYPE_LABEL = {"block": "Blocos", "quiz": "Quiz", "code": "Código"}


def _level(attempts: int, wrong: int, solved: bool) -> str:
    if not solved and wrong >= 2:
        return "CRÍTICO"
    if not solved and wrong >= 1:
        return "ATENÇÃO"
    if solved and wrong >= 3:
        return "DIFÍCIL"
    if solved and wrong >= 1:
        return "MODERADO"
    return "TRANQUILO"


def analyze_submissions(submissions: list) -> dict:
    ordered = sorted(submissions, key=lambda s: (s.created_at, s.id or 0))
    per_ex: dict[int, list] = {}
    for sub in ordered:
        per_ex.setdefault(sub.exercise_id, []).append(sub)

    difficulties = []
    first_try_ok = 0
    solved_attempts = []
    type_att: dict[str, list[int]] = {}
    for ex_id, subs in per_ex.items():
        ex = subs[0].exercise
        solved_idx = next((i for i, x in enumerate(subs) if x.status == "CORRECT"), None)
        solved = solved_idx is not None
        considered = subs[: solved_idx + 1] if solved else subs
        wrong = sum(1 for x in considered if x.status != "CORRECT")
        first_try = solved_idx == 0
        if first_try:
            first_try_ok += 1
        if solved:
            solved_attempts.append(solved_idx + 1)
        ex_type = ex.type if ex else "code"
        bucket = type_att.setdefault(ex_type, [0, 0])
        bucket[0] += len(considered)
        bucket[1] += 1 if solved else 0
        difficulties.append(
            DifficultyStat(
                exercise_id=ex_id,
                title=ex.title if ex else f"Exercício {ex_id}",
                type=TYPE_LABEL.get(ex_type, ex_type),
                classroom=(ex.classroom.name if ex and ex.classroom else ""),
                attempts=len(considered),
                wrong=wrong,
                solved=solved,
                first_try=first_try,
                attempts_to_solve=(solved_idx + 1) if solved else None,
                error_rate=round(100 * wrong / len(considered)) if considered else 0,
                level=_level(len(considered), wrong, solved),
            )
        )
    order = {"CRÍTICO": 0, "ATENÇÃO": 1, "DIFÍCIL": 2, "MODERADO": 3, "TRANQUILO": 4}
    difficulties.sort(key=lambda d: (order[d.level], -d.wrong, -d.attempts))

    type_accuracy = [
        TypeAccuracy(
            name=TYPE_LABEL.get(t, t),
            attempts=a,
            correct=c,
            accuracy=round(100 * c / a) if a else 0,
        )
        for t, (a, c) in type_att.items()
    ]
    total = len(per_ex)
    total_att = sum(d.attempts for d in difficulties)
    total_correct = sum(1 for d in difficulties if d.solved)
    return {
        "difficulties": difficulties,
        "type_accuracy": type_accuracy,
        "accuracy_pct": round(100 * total_correct / total_att) if total_att else 0,
        "first_try_pct": round(100 * first_try_ok / total) if total else 0,
        "avg_attempts_to_solve": round(sum(solved_attempts) / len(solved_attempts), 1) if solved_attempts else 0,
    }


def build_insights(analysis: dict, daily: list, tracks: list) -> list[Insight]:
    out: list[Insight] = []
    diffs = analysis["difficulties"]
    if not diffs:
        out.append(Insight(kind="info", text="Ainda não há exercícios de sala resolvidos. Faça atividades para gerar o diagnóstico."))
    for d in diffs:
        if d.level == "CRÍTICO":
            out.append(Insight(kind="critical", text=f"Dificuldade séria em \"{d.title}\" ({d.type}): {d.wrong} tentativas erradas e ainda não resolvido. Revise o conceito e peça ajuda ao professor."))
        elif d.level == "ATENÇÃO":
            out.append(Insight(kind="warn", text=f"\"{d.title}\" ({d.type}) ainda não foi resolvido após {d.attempts} tentativa(s). Releia o enunciado e teste com os exemplos."))
        elif d.level == "DIFÍCIL":
            out.append(Insight(kind="warn", text=f"\"{d.title}\" exigiu {d.attempts_to_solve} tentativas para ser resolvido. Vale revisar o tema antes de seguir."))
    accs = [t for t in analysis["type_accuracy"] if t.attempts >= 3]
    if len(accs) >= 2:
        worst = min(accs, key=lambda t: t.accuracy)
        best = max(accs, key=lambda t: t.accuracy)
        if best.accuracy - worst.accuracy >= 20:
            out.append(Insight(kind="warn", text=f"Maior dificuldade em exercícios de {worst.name} ({worst.accuracy}% de acerto), contra {best.accuracy}% em {best.name}. Priorize praticar {worst.name}."))
    if analysis["first_try_pct"] and analysis["first_try_pct"] < 40 and len(diffs) >= 3:
        out.append(Insight(kind="warn", text=f"Só {analysis['first_try_pct']}% dos exercícios foram resolvidos de primeira. Teste o código com os exemplos antes de enviar."))
    if diffs and all(d.level == "TRANQUILO" for d in diffs):
        out.append(Insight(kind="good", text="Bom desempenho: todos os exercícios foram resolvidos de primeira."))
    if sum(d.desafios for d in daily[-3:]) == 0 and diffs:
        out.append(Insight(kind="info", text="Nenhuma atividade nos últimos 3 dias. Retome para manter a sequência."))
    for t in tracks:
        if 0 < t.completed < t.total:
            out.append(Insight(kind="info", text=f"Trilha \"{t.title}\" parada em {t.completed}/{t.total} lições."))
            break
    return out


@router.get("/me", response_model=StatsOut)
def my_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user_id = current_user.id

    submissions = db.scalars(
        select(Submission).where(Submission.user_id == user_id)
    ).all()

    metas = list_track_meta(db)
    xp_per_lesson = {
        m["slug"]: (m["xp_total"] // m["lessons_count"]) if m["lessons_count"] else 0
        for m in metas
    }
    lessons = db.scalars(
        select(TrackProgress).where(TrackProgress.user_id == user_id)
    ).all()

    today = datetime.utcnow().date()
    daily = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        day_subs = [s for s in submissions if s.created_at.date() == day]
        day_lessons = [l for l in lessons if l.completed_at.date() == day]
        daily.append(
            DailyStat(
                day=WEEKDAYS[day.weekday()],
                date=day.isoformat(),
                desafios=len(day_subs) + len(day_lessons),
                xp=sum(s.xp_earned for s in day_subs)
                + sum(xp_per_lesson.get(l.track_slug, 0) for l in day_lessons),
            )
        )

    by_type = {"block": 0, "quiz": 0, "code": 0}
    status_counts = {"CORRECT": 0, "PARTIAL": 0, "INCORRECT": 0}
    for s in submissions:
        if s.status in status_counts:
            status_counts[s.status] += 1
        if s.status == "CORRECT" and s.exercise and s.exercise.type in by_type:
            by_type[s.exercise.type] += 1

    categories = [
        CategoryStat(name="Blocos", value=by_type["block"]),
        CategoryStat(name="Quiz", value=by_type["quiz"]),
        CategoryStat(name="Código", value=by_type["code"]),
        CategoryStat(name="Lições", value=len(lessons)),
    ]
    statuses = [
        StatusStat(name="Corretos", value=status_counts["CORRECT"]),
        StatusStat(name="Parciais", value=status_counts["PARTIAL"]),
        StatusStat(name="Incorretos", value=status_counts["INCORRECT"]),
    ]

    tracks = []
    for meta in metas:
        completed = db.scalars(
            select(TrackProgress.lesson_id).where(
                TrackProgress.user_id == user_id,
                TrackProgress.track_slug == meta["slug"],
            )
        ).all()
        tracks.append(
            TrackStat(
                slug=meta["slug"],
                title=meta["title"][:18],
                completed=len(completed),
                total=meta["lessons_count"],
            )
        )

    analysis = analyze_submissions(submissions)

    return StatsOut(
        accuracy_pct=analysis["accuracy_pct"],
        first_try_pct=analysis["first_try_pct"],
        avg_attempts_to_solve=analysis["avg_attempts_to_solve"],
        type_accuracy=analysis["type_accuracy"],
        difficulties=analysis["difficulties"],
        insights=build_insights(analysis, daily, tracks),
        total_submissions=len(submissions) + len(lessons),
        total_solved=status_counts["CORRECT"],
        total_correct=status_counts["CORRECT"],
        total_partial=status_counts["PARTIAL"],
        total_incorrect=status_counts["INCORRECT"],
        today_xp=daily[-1].xp,
        daily=daily,
        categories=categories,
        statuses=statuses,
        tracks=tracks,
    )
