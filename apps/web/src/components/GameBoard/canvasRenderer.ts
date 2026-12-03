import {
  BALL_RADIUS,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_WIDTH,
  PADDLE_Y,
} from '../../game/geometry'
import type { GameState } from '../../game/types'

const brickColors = ['#4f9b71', '#d5b64c', '#d36c55']

export function drawGameBoard(canvas: HTMLCanvasElement | null, state: GameState) {
  if (!canvas) return

  const bounds = canvas.getBoundingClientRect()
  if (bounds.width === 0 || bounds.height === 0) return

  const pixelRatio = window.devicePixelRatio || 1
  const width = Math.round(bounds.width * pixelRatio)
  const height = Math.round(bounds.height * pixelRatio)
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height

  const context = canvas.getContext('2d')
  if (!context) return

  context.setTransform(width / BOARD_WIDTH, 0, 0, height / BOARD_HEIGHT, 0, 0)
  context.fillStyle = '#202a32'
  context.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT)

  for (const brick of state.bricks) {
    if (!brick.active) continue

    context.fillStyle = brickColors[brick.row % brickColors.length]
    context.beginPath()
    context.roundRect(brick.x, brick.y, brick.width, brick.height, 3)
    context.fill()
  }

  context.fillStyle = '#f2eee0'
  context.beginPath()
  context.arc(state.ball.x, state.ball.y, BALL_RADIUS, 0, Math.PI * 2)
  context.fill()

  context.fillStyle = '#d6df64'
  context.beginPath()
  context.roundRect(state.paddle.x - PADDLE_WIDTH / 2, PADDLE_Y, PADDLE_WIDTH, PADDLE_HEIGHT, 4)
  context.fill()
}
