
import { createInitialState } from "./createInitialState"

export class GameEngine {
  constructor() {
    this.state = createInitialState()
    this.systems = []
    this.isRunning = false
  }

  addSystem(system) {
    this.systems.push(system)
  }

  start() {
    this.state.status = "PLAYING"
    this.isRunning = true
  }

  stop() {
    this.isRunning = false
  }

  reset() {
    this.state = createInitialState()
    this.isRunning = false
  }

  update(delta) {
    if (!this.isRunning) return

    if (this.state.status !== "PLAYING") {
      this.isRunning = false
      return
    }

    // Prevent invalid or unusually large frame deltas.
    const safeDelta = Math.max(0, Math.min(delta, 0.1))

    if (safeDelta === 0) return

    const game = this.state.game
    const meta = this.state.meta
    const world = this.state.world

    // Simulate only the time remaining in the challenge.
    const stepDelta = Math.min(
      safeDelta,
      game.timeRemaining
    )

    if (stepDelta <= 0) {
      game.timeRemaining = 0
      this.finishGame()
      return
    }

    // Update challenge timer and elapsed time.
    game.timeRemaining = Math.max(
      0,
      game.timeRemaining - stepDelta
    )

    meta.timeElapsed += stepDelta

    // Update world distance.
    world.distanceTraveled += world.speed * stepDelta

    // Gradually increase game speed.
    if (world.speed < world.maxSpeed) {
      world.speed = Math.min(
        world.maxSpeed,
        world.speed + 2 * stepDelta
      )
    }

    // Update game systems.
    for (const system of this.systems) {
      system.update(this.state, stepDelta)

      if (this.state.status !== "PLAYING") {
        break
      }
    }

    // A successful XP target takes priority if reached
    // during the final simulation step.
    if (this.state.score.value >= game.xpTarget) {
      this.state.score.value = game.xpTarget
      meta.completionTime = Number(
        meta.timeElapsed.toFixed(3)
      )

      this.state.status = "WIN"
      this.isRunning = false
      return
    }

    // Challenge failed when time runs out.
    if (game.timeRemaining <= 0) {
      game.timeRemaining = 0
      this.finishGame()
      return
    }

    // Handle other terminal states.
    if (this.state.status !== "PLAYING") {
      this.isRunning = false
    }
  }

  finishGame() {
    this.state.status = "GAME_OVER"
    this.isRunning = false
  }

  getState() {
    return this.state
  }
}
