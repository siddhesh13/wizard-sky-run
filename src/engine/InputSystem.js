export const InputSystem = {
  mode: "keyboard",
  engine: null,
  initialized: false,

  init(engine) {
    // If React remounts the application with a new engine, detach the old
    // listener before attaching this system to the new engine.
    if (this.initialized && this.engine !== engine) {
      window.removeEventListener("keydown", this.handleKeyDown)
      this.initialized = false
    }

    this.engine = engine

    if (this.initialized) return

    window.addEventListener("keydown", this.handleKeyDown)
    this.initialized = true
  },

  dispose(engine) {
    // Do not let an old component cleanup detach a newer engine's listener.
    if (engine && this.engine !== engine) return

    if (this.initialized) {
      window.removeEventListener("keydown", this.handleKeyDown)
    }

    this.initialized = false
    this.engine = null
    this.mode = "keyboard"
  },

  setMode(mode) {
    this.mode = mode === "motion" ? "motion" : "keyboard"
  },

  handleKeyDown: (event) => {
    const system = InputSystem
    if (system.mode !== "keyboard" || !system.engine) return

    const state = system.engine.getState()
    const player = state.player

    if (state.status !== "PLAYING" || !player) return

    if (event.code === "ArrowLeft" || event.code === "KeyA") {
      player.targetLane = Math.max(player.targetLane - 1, -1)
    }

    if (event.code === "ArrowRight" || event.code === "KeyD") {
      player.targetLane = Math.min(player.targetLane + 1, 1)
    }

    if (
      (event.code === "Space" ||
        event.code === "ArrowUp" ||
        event.code === "KeyW") &&
      player.isGrounded
    ) {
      player.velocityY = 15
    }
  },

  update() {},
}
