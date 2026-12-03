import {
  BALL_RADIUS,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_WIDTH,
  PADDLE_Y,
} from './geometry'
import type { Ball, Brick, GameState, GameStatus } from './types'

const maximumFrameMs = 50

function overlapsBrick(ball: Ball, brick: Brick): boolean {
  const nearestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width))
  const nearestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height))
  const dx = ball.x - nearestX
  const dy = ball.y - nearestY

  return dx * dx + dy * dy <= ball.radius * ball.radius
}

export function advanceGame(state: GameState, totalLevels = 3, deltaMs = 1000 / 60): GameState {
  if (state.status !== 'running') return state

  const frameMs = Math.min(Math.max(deltaMs, 0), maximumFrameMs)
  const timeStep = frameMs / 1000
  const previousBall = state.ball
  let ball = {
    ...previousBall,
    x: previousBall.x + previousBall.vx * timeStep,
    y: previousBall.y + previousBall.vy * timeStep,
  }

  if (ball.x - ball.radius <= 0) ball = { ...ball, x: ball.radius, vx: Math.abs(ball.vx) }
  if (ball.x + ball.radius >= BOARD_WIDTH) {
    ball = { ...ball, x: BOARD_WIDTH - ball.radius, vx: -Math.abs(ball.vx) }
  }
  if (ball.y - ball.radius <= 0) ball = { ...ball, y: ball.radius, vy: Math.abs(ball.vy) }

  const elapsedMs = state.elapsedMs + Math.max(deltaMs, 0)
  if (ball.y - ball.radius > BOARD_HEIGHT) {
    const lives = Math.max(0, state.lives - 1)

    return {
      ...state,
      ball: { x: state.paddle.x, y: 430, vx: 0, vy: 0, radius: BALL_RADIUS },
      lives,
      elapsedMs,
      status: lives === 0 ? 'lost' : 'ready',
    }
  }

  const paddleLeft = state.paddle.x - PADDLE_WIDTH / 2
  const paddleRight = state.paddle.x + PADDLE_WIDTH / 2
  if (
    ball.vy > 0
    && ball.y + ball.radius >= PADDLE_Y
    && ball.y - ball.radius <= PADDLE_Y + PADDLE_HEIGHT
    && ball.x >= paddleLeft - ball.radius
    && ball.x <= paddleRight + ball.radius
  ) {
    const offset = Math.max(-1, Math.min(1, (ball.x - state.paddle.x) / (PADDLE_WIDTH / 2)))
    const angle = offset * Math.PI / 3
    ball = {
      ...ball,
      y: PADDLE_Y - ball.radius,
      vx: Math.sin(angle) * state.ballSpeed,
      vy: -Math.cos(angle) * state.ballSpeed,
    }
  }

  const hitIndex = state.bricks.findIndex((brick) => brick.active && overlapsBrick(ball, brick))
  let bricks = state.bricks
  let score = state.score
  if (hitIndex >= 0) {
    const hitBrick = state.bricks[hitIndex]
    const hitFromSide = previousBall.x + previousBall.radius <= hitBrick.x
      || previousBall.x - previousBall.radius >= hitBrick.x + hitBrick.width
    ball = hitFromSide
      ? { ...ball, vx: -ball.vx }
      : { ...ball, vy: -ball.vy }
    bricks = state.bricks.map((brick, index) => index === hitIndex ? { ...brick, active: false } : brick)
    score += 10
  }

  const remainingBricks = bricks.some((brick) => brick.active)
  const status: GameStatus = !remainingBricks
    ? state.levelIndex >= totalLevels - 1 ? 'won' : 'level-complete'
    : 'running'

  return { ...state, ball, bricks, score, elapsedMs, status }
}
