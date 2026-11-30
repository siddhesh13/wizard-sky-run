import "./GameHUD.css"

function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.ceil(seconds ?? 0))
  const minutes = Math.floor(safeSeconds / 60)
  const remainingSeconds = safeSeconds % 60

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`
}

export default function GameHUD({ state }) {
  if (!state || state.status !== "PLAYING") {
    return null
  }

  const { score, game } = state

  const xp = Math.max(0, score?.value ?? 0)
  const xpTarget = game?.xpTarget ?? 1000
  const timeRemaining = Math.max(0, game?.timeRemaining ?? 60)
  const durationSeconds = Math.max(1, game?.durationSeconds ?? 60)

  const xpProgress = Math.min((xp / xpTarget) * 100, 100)
  const timeProgress = Math.max(
    0,
    Math.min((timeRemaining / durationSeconds) * 100, 100)
  )

  const isLowTime = timeRemaining <= 10
  const currentStreak = score?.currentStreak ?? 0
  const healthyCollected = score?.healthyCollected ?? 0
  const unhealthyHits = score?.unhealthyHits ?? 0

  return (
    <div className={`game-hud ${isLowTime ? "game-hud-low-time" : ""}`}>
      <div className="hud-card hud-progress">
        <div className="hud-progress-header">
          <span className="hud-label">XP PROGRESS</span>
          <span className="hud-progress-count">
            {Math.floor(xp)} / {xpTarget}
          </span>
        </div>

        <div
          className="hud-progress-track"
          role="progressbar"
          aria-label="XP progress"
          aria-valuemin={0}
          aria-valuemax={xpTarget}
          aria-valuenow={Math.floor(Math.min(xp, xpTarget))}
        >
          <div
            className="hud-progress-fill"
            style={{ width: `${xpProgress}%` }}
          />
        </div>
      </div>

      <div
        className={`hud-card hud-timer ${
          isLowTime ? "hud-timer-warning" : ""
        }`}
        aria-live={isLowTime ? "assertive" : "off"}
      >
        <div className="hud-progress-header">
          <span className="hud-label">TIME</span>
          <span className="hud-timer-value">
            {formatTime(timeRemaining)}
          </span>
        </div>

        <div className="hud-progress-track">
          <div
            className="hud-timer-fill"
            style={{ width: `${timeProgress}%` }}
          />
        </div>
      </div>

      <div className="hud-stats" aria-label="Run statistics">
        <div className="hud-stat hud-healthy-stat">
          <span className="hud-stat-icon" aria-hidden="true">🥦</span>
          <span className="hud-stat-value">{healthyCollected}</span>
          <span className="hud-stat-label">Healthy</span>
        </div>

        <div className="hud-stat hud-unhealthy-stat">
          <span className="hud-stat-icon" aria-hidden="true">⚠️</span>
          <span className="hud-stat-value">{unhealthyHits}</span>
          <span className="hud-stat-label">Unhealthy</span>
        </div>

        <div className={`hud-stat hud-streak-stat ${currentStreak >= 3 ? "hud-streak-active" : ""}`}>
          <span className="hud-stat-icon" aria-hidden="true">🔥</span>
          <span className="hud-stat-value">{currentStreak}</span>
          <span className="hud-stat-label">Streak</span>
        </div>
      </div>
    </div>
  )
}
