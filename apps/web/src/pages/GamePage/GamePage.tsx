import { GameButton, StatusStat } from '@breakout/ui-components'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import GameBoard from '../../components/GameBoard/GameBoard'
import { getLevel, levels } from '../../data/levels'
import { advanceGame, createGameState, launchGame, movePaddle, movePaddleBy, restartRound, togglePause } from '../../game/gameEngine'
import { getGameAction } from '../../game/input'
import { formatDuration, readGameResults, saveGameResult, type GameResult } from '../../game/statistics'
import type { GameState } from '../../game/types'
import { useGameLoop } from '../../game/useGameLoop'
import './GamePage.css'

export default function GamePage() {
  const [searchParams] = useSearchParams()
  const requestedLevel = getLevel(searchParams.get('levelId') ?? undefined) ?? levels[0]
  const requestedIndex = Math.max(0, levels.findIndex((level) => level.id === requestedLevel.id))
  const [game, setGame] = useState<GameState>(() => createGameState(requestedLevel, requestedIndex))
  const [results, setResults] = useState(readGameResults)
  const lastRecordedGame = useRef<GameState | null>(null)
  const activeLevel = levels[game.levelIndex] ?? levels[0]
  const isRunning = game.status === 'running'
  const updateGame = useCallback((deltaMs: number) => {
    setGame((current) => advanceGame(current, levels.length, deltaMs))
  }, [])

  useGameLoop(isRunning, updateGame)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return

      const action = getGameAction(event.key)
      if (!action) return
      if (action === 'toggle' && target instanceof HTMLElement && ['BUTTON', 'A'].includes(target.tagName)) return
      event.preventDefault()

      if (action === 'left') setGame((current) => movePaddleBy(current, -1))
      if (action === 'right') setGame((current) => movePaddleBy(current, 1))
      if (action === 'toggle') setGame((current) => current.status === 'ready' ? launchGame(current) : togglePause(current))
      if (action === 'restart') setGame((current) => restartRound(current, levels[current.levelIndex] ?? levels[0]))
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (game.status !== 'level-complete' && game.status !== 'won' && game.status !== 'lost') return
    if (lastRecordedGame.current === game) return

    lastRecordedGame.current = game
    const result: GameResult = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      levelId: game.levelId,
      levelName: activeLevel.name,
      score: game.score,
      durationMs: game.elapsedMs,
      outcome: game.status === 'level-complete' ? 'completed' : game.status,
      savedAt: new Date().toISOString(),
    }
    setResults(saveGameResult(result))
  }, [activeLevel.name, game])

  function startNextLevel() {
    setGame((current) => {
      const nextLevel = levels[current.levelIndex + 1]
      if (!nextLevel) return current

      return createGameState(nextLevel, current.levelIndex + 1, current.score, current.lives)
    })
  }

  function restartCurrentLevel() {
    setGame((current) => restartRound(current, levels[current.levelIndex] ?? levels[0]))
  }

  return (
    <div className="content-page">
      <h1>Игра «Брейкаут»</h1>
      <div className="game-layout">
        <section aria-labelledby="game-level-title" className="game-panel">
          <div className="game-panel__heading">
            <div>
              <p className="eyebrow">{activeLevel.difficulty} · скорость {activeLevel.ballSpeed} ед./с</p>
              <h2 id="game-level-title">{activeLevel.name}</h2>
            </div>
            <span className="round-label">Раунд {String(game.levelIndex + 1).padStart(2, '0')}</span>
          </div>
          <GameBoard onMovePaddle={(x) => setGame((current) => movePaddle(current, x))} state={game} />
          <p className="game-controls-hint">Управление: мышь или стрелки. Пробел ставит игру на паузу, R начинает уровень заново.</p>
          <div aria-label="Управление игрой" className="game-actions">
            {game.status === 'ready' && <GameButton onClick={() => setGame(launchGame)}>Запустить мяч</GameButton>}
            {game.status === 'running' && <GameButton onClick={() => setGame(togglePause)}>Пауза</GameButton>}
            {game.status === 'paused' && <GameButton onClick={() => setGame(launchGame)}>Продолжить</GameButton>}
            {game.status === 'level-complete' && <GameButton onClick={startNextLevel}>Следующий уровень</GameButton>}
            {game.status === 'won' && <GameButton href="/">На главную</GameButton>}
            {game.status === 'lost' && <GameButton onClick={restartCurrentLevel}>Повторить уровень</GameButton>}
            {game.status !== 'won' && game.status !== 'lost' && (
              <GameButton onClick={restartCurrentLevel} variant="secondary">Начать уровень заново</GameButton>
            )}
          </div>
        </section>
        <aside aria-label="Информация об уровне" className="game-sidebar">
          <h2>Результат</h2>
          <section aria-label="Показатели игры" className="stats-grid">
            <StatusStat label="Счёт" value={String(game.score).padStart(3, '0')} />
            <StatusStat label="Попытки" value={String(game.lives).padStart(2, '0')} />
            <StatusStat label="Уровень" value={`${game.levelIndex + 1} / ${levels.length}`} />
            <StatusStat label="Время" value={formatDuration(game.elapsedMs)} />
          </section>
          <p className="game-sidebar__description">{activeLevel.description}</p>
          <Link to={`/levels/${activeLevel.id}`}>Об уровне</Link>
          <section aria-labelledby="game-history-title" className="game-history">
            <h3 id="game-history-title">Последние результаты</h3>
            {results.length === 0 ? (
              <p className="game-history__empty">Завершённые раунды появятся здесь.</p>
            ) : (
              <ol className="game-history__list">
                {results.slice(0, 5).map((result) => (
                  <li key={result.id}>
                    <span>{result.levelName} · {result.outcome === 'lost' ? 'поражение' : result.outcome === 'won' ? 'победа' : 'пройден'}</span>
                    <strong>{result.score} очков · {formatDuration(result.durationMs)}</strong>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
