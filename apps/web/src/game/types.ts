export type GameStatus = 'ready' | 'running' | 'paused' | 'level-complete' | 'won' | 'lost'

export type Ball = {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
}

export type Paddle = {
  x: number
}

export type Brick = {
  id: string
  x: number
  y: number
  width: number
  height: number
  row: number
  active: boolean
}

export type GameState = {
  levelId: number
  levelIndex: number
  ballSpeed: number
  ball: Ball
  paddle: Paddle
  bricks: Brick[]
  score: number
  lives: number
  roundScore: number
  roundLives: number
  elapsedMs: number
  status: GameStatus
}
