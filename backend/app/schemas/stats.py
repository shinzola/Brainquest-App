from pydantic import BaseModel


class DailyStat(BaseModel):
    day: str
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


class StatsOut(BaseModel):
    total_submissions: int
    total_solved: int
    total_correct: int
    total_partial: int
    total_incorrect: int
    daily: list[DailyStat]
    categories: list[CategoryStat]
    statuses: list[StatusStat]
    tracks: list[TrackStat]
