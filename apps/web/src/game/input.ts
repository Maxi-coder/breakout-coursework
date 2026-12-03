export type GameAction = 'left' | 'right' | 'toggle' | 'restart'

export function getGameAction(key: string): GameAction | undefined {
  if (key === 'ArrowLeft' || key.toLowerCase() === 'a') return 'left'
  if (key === 'ArrowRight' || key.toLowerCase() === 'd') return 'right'
  if (key === ' ' || key === 'Spacebar') return 'toggle'
  if (key.toLowerCase() === 'r') return 'restart'

  return undefined
}
