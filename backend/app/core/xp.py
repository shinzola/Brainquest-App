import math

BASE_XP = 100
XP_INCREMENT = 150


def xp_to_next_level(level: int) -> int:
    return BASE_XP + (level - 1) * XP_INCREMENT


def total_xp_for_level(level: int) -> int:
    if level <= 1:
        return 0
    return (level - 1) * (75 * level - 50)


def compute_level(total_xp: int) -> int:
    if total_xp < BASE_XP:
        return 1
    n = (125 + math.sqrt(625 + 300 * total_xp)) / 150
    return int(n)


def xp_progress(total_xp: int) -> dict:
    level = compute_level(total_xp)
    xp_start = total_xp_for_level(level)
    xp_end = total_xp_for_level(level + 1)
    current = total_xp - xp_start
    needed = xp_end - xp_start
    pct = round((current / needed) * 100) if needed > 0 else 100
    return {
        "level": level,
        "current_xp": current,
        "xp_to_next": needed,
        "progress_pct": pct,
    }
