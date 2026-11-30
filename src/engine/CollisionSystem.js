import { GAME_CONFIG } from "../data/itemCatalog"

function clampXP(value) {
  return Math.max(0, Math.min(value, GAME_CONFIG.xpTarget))
}

function emitCollectionEffect(state, item, kind, details = {}) {
  const meta = state.meta
  const id = meta.nextEffectId ?? 1
  meta.nextEffectId = id + 1

  const laneX = state.world.lanePositions[item.laneIndex + 1] ?? state.player.positionX

  state.effects ??= []
  state.effects.push({
    id,
    kind,
    x: laneX,
    y: (item.y ?? 1) + 0.25,
    z: item.z,
    label: details.label ?? "",
    bonusLabel: details.bonusLabel ?? "",
    streak: details.streak ?? 0,
  })

  if (state.effects.length > 30) {
    state.effects.splice(0, state.effects.length - 30)
  }
}

function collectHealthyItem(state, item) {
  const score = state.score
  const previousXP = score.value
  const points = item.points ?? GAME_CONFIG.healthyItemXp

  score.value = clampXP(score.value + points)
  score.healthyCollected += 1
  score.currentStreak += 1
  score.bestStreak = Math.max(score.bestStreak, score.currentStreak)

  const bonus = GAME_CONFIG.streakBonuses[score.currentStreak] ?? 0
  if (bonus > 0) {
    score.value = clampXP(score.value + bonus)
    score.streakBonusXp = (score.streakBonusXp ?? 0) + bonus
  }

  const gainedXP = score.value - previousXP
  emitCollectionEffect(state, item, "healthy", {
    label: `+${gainedXP} XP`,
    bonusLabel: bonus > 0 ? `+${bonus} BONUS` : "",
    streak: score.currentStreak,
  })
}

function collectUnhealthyItem(state, item) {
  const score = state.score
  const previousXP = score.value
  const penalty = item.penalty ?? GAME_CONFIG.unhealthyItemPenalty

  score.value = clampXP(score.value - penalty)
  score.unhealthyHits += 1
  score.currentStreak = 0

  emitCollectionEffect(state, item, "unhealthy", {
    label: `-${previousXP - score.value} XP`,
  })
}

function overlapsOnAxis(aMin, aMax, bMin, bMax) {
  return aMax >= bMin && aMin <= bMax
}

// Items and the player share the same logical lane IDs: -1, 0, +1.
// Do not compare rendered world-space X values here. The character is eased
// between lane centres, while the item is placed directly at its lane centre.
// Comparing floats made side-lane collection timing dependent on interpolation.
function isSameLogicalLane(player, item) {
  return player.targetLane === item.laneIndex
}

// Swept depth collision prevents fast-moving items from passing between frames.
function didCrossPlayerDepth(item, player) {
  const halfDepth = ((player.depth ?? 1) + (item.depth ?? 1)) / 2
  const previousZ = Number.isFinite(item.previousZ) ? item.previousZ : item.z

  return overlapsOnAxis(
    Math.min(previousZ, item.z),
    Math.max(previousZ, item.z),
    -halfDepth,
    halfDepth
  )
}

function overlapsPlayerVertically(player, item) {
  const playerMinY = player.y
  const playerMaxY = player.y + (player.height ?? 2)
  const itemY = item.y ?? 1
  const halfHeight = (item.height ?? 1) / 2

  return overlapsOnAxis(
    playerMinY,
    playerMaxY,
    itemY - halfHeight,
    itemY + halfHeight
  )
}

export const CollisionSystem = {
  update(state) {
    const player = state.player
    const remainingItems = []

    for (const item of state.items) {
      const validCategory = item.category === "healthy" || item.category === "unhealthy"
      if (!validCategory) {
        remainingItems.push(item)
        continue
      }

      const collided =
        isSameLogicalLane(player, item) &&
        didCrossPlayerDepth(item, player) &&
        overlapsPlayerVertically(player, item)

      if (!collided) {
        remainingItems.push(item)
        continue
      }

      if (item.category === "healthy") {
        collectHealthyItem(state, item)
      } else {
        collectUnhealthyItem(state, item)
      }
    }

    state.items = remainingItems
  }
}
