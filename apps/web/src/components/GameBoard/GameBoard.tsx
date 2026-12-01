import { useEffect, useRef, type PointerEvent } from 'react'

import { drawGameBoard } from './canvasRenderer'
import { BOARD_WIDTH, type GameState } from '../../game/gameEngine'

import './GameBoard.css'

type GameBoardProps = {
  state: GameState
  onMovePaddle: (x: number) => void
}

const statusMessages: Record<GameState['status'], string> = {
  ready: 'Нажмите «Запустить мяч»',
  running: '',
  paused: 'Игра на паузе',
  'level-complete': 'Уровень пройден',
  won: 'Вы прошли все уровни',
  lost: 'Попытки закончились',
}

export default function GameBoard({ state, onMovePaddle }: GameBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    drawGameBoard(canvasRef.current, state)
  }, [state])

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    if (bounds.width === 0) return
    const x = ((event.clientX - bounds.left) / bounds.width) * BOARD_WIDTH
    onMovePaddle(x)
  }

  return (
    <div
      aria-label="Игровое поле. Перемещайте платформу мышью или стрелками."
      className="game-board"
      onPointerMove={handlePointerMove}
      role="application"
    >
      <canvas
        aria-label="Игровое поле с мячом, платформой и блоками"
        className="game-board__canvas"
        data-ball-x={Math.round(state.ball.x)}
        data-paddle-x={Math.round(state.paddle.x)}
        ref={canvasRef}
      >
        Игровое поле «Брейкаут»
      </canvas>
      {statusMessages[state.status] && (
        <div aria-live="polite" className="game-board__message">
          {statusMessages[state.status]}
        </div>
      )}
    </div>
  )
}
