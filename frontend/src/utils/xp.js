const BASE_XP = 100
const XP_INCREMENT = 150

export function xpToNextLevel(level) {
  return BASE_XP + (level - 1) * XP_INCREMENT
}

export function totalXpForLevel(level) {
  if (level <= 1) return 0
  return (level - 1) * (75 * level - 50)
}

export function computeLevel(totalXp) {
  if (totalXp < BASE_XP) return 1
  const n = (125 + Math.sqrt(625 + 300 * totalXp)) / 150
  return Math.floor(n)
}

export function xpProgress(totalXp) {
  const level = computeLevel(totalXp)
  const xpStart = totalXpForLevel(level)
  const xpEnd = totalXpForLevel(level + 1)
  const current = totalXp - xpStart
  const needed = xpEnd - xpStart
  const pct = needed > 0 ? Math.round((current / needed) * 100) : 100
  return { level, currentXp: current, xpToNext: needed, progressPct: pct }
}
