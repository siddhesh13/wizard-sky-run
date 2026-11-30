
const KEY = "wizard_runner_fastest_times_v2"

export function saveScore(name, result) {
  if (
    !result ||
    !Number.isFinite(result.completionTime) ||
    result.completionTime <= 0
  ) {
    return
  }

  const playerName = (name || "WizardRunner").trim() || "WizardRunner"

  let existing = []

  try {
    existing = JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    existing = []
  }

  const normalizedName = playerName.toLowerCase()

  const previousRecord = existing.find(
    entry => entry.name.toLowerCase() === normalizedName
  )

  // Keep the player's previous record if it is faster.
  if (
    previousRecord &&
    previousRecord.completionTime <= result.completionTime
  ) {
    return
  }

  // Replace the player's old personal best.
  const updated = existing.filter(
    entry => entry.name.toLowerCase() !== normalizedName
  )

  updated.push({
    id: normalizedName,
    name: playerName,
    completionTime: Number(result.completionTime.toFixed(3)),
    xp: Math.floor(result.xp ?? 0),
    healthyCollected: result.healthyCollected ?? 0,
    unhealthyHits: result.unhealthyHits ?? 0,
    bestStreak: result.bestStreak ?? 0,
    achievedAt: new Date().toISOString()
  })

  // Fastest completion time comes first.
  updated.sort(
    (a, b) => a.completionTime - b.completionTime
  )

  localStorage.setItem(KEY, JSON.stringify(updated.slice(0, 10)))
}

export function getScores() {
  try {
    const scores = JSON.parse(localStorage.getItem(KEY)) || []

    return scores.sort(
      (a, b) => a.completionTime - b.completionTime
    )
  } catch {
    return []
  }
}
