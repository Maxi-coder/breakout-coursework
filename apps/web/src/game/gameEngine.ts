import { BALL_RADIUS, BOARD_WIDTH, PADDLE_WIDTH } from './geometry'
import type { Ball, GameState } from './types'
import type { Level } from '../data/levels'

export {
  BALL_RADIUS,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_WIDTH,
  PADDLE_Y,
} from './geometry'
export { advanceGame } from './physics'
export type { Ball, Brick, GameState, GameStatus, Paddle } from './types'

const brickWidth = 68
const brickHeight = 16
const brickGap = 8
const paddleSpeed = 36
const initialLives = 3
const defaultBallSpeed = 300

function createBall(x: number): Ball {
  return { x, y: 430, vx: 0, vy: 0, radius: BALL_RADIUS }
}

function createBricks(pattern: string[]) {
  return pattern.flatMap((row, rowIndex) =>
    row.split('').flatMap((cell, columnIndex) => {
      if (cell !== '1') return []

      return [{
        id: `${rowIndex}-${columnIndex}`,
        x: 24 + columnIndex * (brickWidth + brickGap),
        y: 36 + rowIndex * (brickHeight + brickGap),
        width: brickWidth,
        height: brickHeight,
        row: rowIndex,
        active: true,
      }]
    }),
  )
}

export function createGameState(
  level: Pick<Level, 'id' | 'pattern'> & Partial<Pick<Level, 'ballSpeed'>>,
  levelIndex: number,
  score = 0,
  lives = initialLives,
): GameState {
  return {
    levelId: level.id,
    levelIndex,
    ballSpeed: level.ballSpeed ?? defaultBallSpeed,
    ball: createBall(BOARD_WIDTH / 2),
    paddle: { x: BOARD_WIDTH / 2 },
    bricks: createBricks(level.pattern),
    score,
    lives,
    roundScore: score,
    roundLives: lives,
    elapsedMs: 0,
    status: 'ready',
  }
}

export function movePaddle(state: GameState, x: number): GameState {
  if (state.status === 'paused' || state.status === 'lost' || state.status === 'won' || state.status === 'level-complete') return state
  const halfWidth = PADDLE_WIDTH / 2
  const paddleX = Math.max(halfWidth, Math.min(BOARD_WIDTH - halfWidth, x))

  return {
    ...state,
    paddle: { x: paddleX },
    ball: state.status === 'ready' ? { ...state.ball, x: paddleX } : state.ball,
  }
}

export function movePaddleBy(state: GameState, direction: -1 | 1): GameState {
  return movePaddle(state, state.paddle.x + direction * paddleSpeed)
}

export function launchGame(state: GameState): GameState {
  if (state.status === 'ready') {
    const horizontalSpeed = state.ballSpeed * 0.25

    return {
      ...state,
      status: 'running',
      ball: {
        ...state.ball,
        vx: horizontalSpeed,
        vy: -Math.sqrt(state.ballSpeed ** 2 - horizontalSpeed ** 2),
      },
    }
  }
  if (state.status === 'paused') return { ...state, status: 'running' }

  return state
}

export function togglePause(state: GameState): GameState {
  if (state.status === 'running') return { ...state, status: 'paused' }
  if (state.status === 'paused') return { ...state, status: 'running' }

  return state
}

export function restartRound(state: GameState, level: Pick<Level, 'id' | 'pattern'> & Partial<Pick<Level, 'ballSpeed'>>): GameState {
  return createGameState(level, state.levelIndex, state.roundScore, state.roundLives)
}
