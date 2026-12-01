import { useEffect } from 'react'

type GameLoopUpdate = (deltaMs: number) => void

export function useGameLoop(isRunning: boolean, update: GameLoopUpdate) {
  useEffect(() => {
    if (!isRunning) return

    let frameId = 0
    let previousTime: number | undefined
    const tick = (time: number) => {
      const deltaMs = previousTime === undefined ? 1000 / 60 : time - previousTime
      previousTime = time
      update(deltaMs)
      frameId = window.requestAnimationFrame(tick)
    }

    frameId = window.requestAnimationFrame(tick)

    return () => window.cancelAnimationFrame(frameId)
  }, [isRunning, update])
}
