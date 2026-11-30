import { GAME_CONFIG } from "../data/itemCatalog"
import { DEFAULT_CHARACTER_ID } from "../characters/characterConfig"

export function createInitialState() {
  const durationSeconds = 60
  const xpTarget = 1000

  return {
    status: "START",

    playerName: "WizardRunner",
    characterId: DEFAULT_CHARACTER_ID,
    controlMode: "keyboard",

    player: {
      laneIndex: 0,
      targetLane: 0,
      positionX: 0,
      y: 0,
      velocityY: 0,
      isGrounded: true,
      width: 1,
      height: 2,
      depth: 1
    },

    world: {
      speed: 14,
      baseSpeed: 14,
      maxSpeed: 50,
      gravity: -25,
      lanePositions: [-3, 0, 3],
      distanceTraveled: 0
    },

    items: [],
    obstacles: [],

    // CollisionSystem appends short-lived visual feedback events here.
    effects: [],

    score: {
      value: 0,
      multiplier: 1,
      healthyCollected: 0,
      unhealthyHits: 0,
      currentStreak: 0,
      bestStreak: 0,
      streakBonusXp: 0
    },

    game: {
      durationSeconds,
      timeRemaining: durationSeconds,
      xpTarget
    },

    meta: {
      timeElapsed: 0,
      completionTime: null,
      lastObstacleSpawn: 0,
      lastItemSpawn: 0,
      lastItemLane: null,
      nextEffectId: 1
    }
  }
}
