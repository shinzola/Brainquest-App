from pydantic import BaseModel


class DailyStat(BaseModel):
    day: str
    date: str = ""
    desafios: int
    xp: int


class CategoryStat(BaseModel):
    name: str
    value: int


class StatusStat(BaseModel):
    name: str
    value: int


class TrackStat(BaseModel):
    slug: str
    title: str
    completed: int
    total: int


class DifficultyStat(BaseModel):
    exercise_id: int
    title: str
    type: str
    classroom: str = ""
    attempts: int
    wrong: int
    solved: bool
    first_try: bool
    attempts_to_solve: int | None = None
    error_rate: int
    level: str


class TypeAccuracy(BaseModel):
    name: str
    attempts: int
    correct: int
    accuracy: int


class Insight(BaseModel):
    kind: str
    text: str


class StatsOut(BaseModel):
    total_submissions: int
    total_solved: int
    total_correct: int
    total_partial: int
    total_incorrect: int
    today_xp: int = 0
    daily: list[DailyStat]
    categories: list[CategoryStat]
    statuses: list[StatusStat]
    tracks: list[TrackStat]
    accuracy_pct: int = 0
    first_try_pct: int = 0
    avg_attempts_to_solve: float = 0
    type_accuracy: list[TypeAccuracy] = []
    difficulties: list[DifficultyStat] = []
    insights: list[Insight] = []
