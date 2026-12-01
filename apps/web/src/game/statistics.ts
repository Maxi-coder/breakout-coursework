export type GameResult = {
  id: string
  levelId: number
  levelName: string
  score: number
  durationMs: number
  outcome: 'completed' | 'won' | 'lost'
  savedAt: string
}

const storageKey = 'breakout-results'
const maximumResults = 20

export function readGameResults(): GameResult[] {
  try {
    const value = window.localStorage.getItem(storageKey)
    if (!value) return []

    const results: unknown = JSON.parse(value)
    if (!Array.isArray(results)) return []

    return results.filter(isGameResult).slice(0, maximumResults)
  } catch {
    return []
  }
}

export function saveGameResult(result: GameResult): GameResult[] {
  const results = [result, ...readGameResults()].slice(0, maximumResults)

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(results))
  } catch {
    return results
  }

  return results
}

export function formatDuration(durationMs: number): string {
  const totalSeconds = Math.floor(durationMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

function isGameResult(value: unknown): value is GameResult {
  if (typeof value !== 'object' || value === null) return false

  const result = value as Partial<GameResult>

  return typeof result.id === 'string'
    && typeof result.levelId === 'number'
    && typeof result.levelName === 'string'
    && typeof result.score === 'number'
    && typeof result.durationMs === 'number'
    && (result.outcome === 'completed' || result.outcome === 'won' || result.outcome === 'lost')
    && typeof result.savedAt === 'string'
}
