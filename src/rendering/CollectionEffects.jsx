import { Html } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { useRef, useState } from "react"

const PARTICLE_COUNT = 12
const EFFECT_DURATION = 0.85

function CollectionBurst({ event, onComplete }) {
  const groupRef = useRef(null)
  const particleRefs = useRef([])
  const elapsedRef = useRef(0)
  const completedRef = useRef(false)

  const isHealthy = event.kind === "healthy"
  const particleColor = isHealthy ? "#a8ff75" : "#ff654f"
  const labelColor = isHealthy ? "#d8ffad" : "#ffb1a3"

  const directions = useRef(
    Array.from({ length: PARTICLE_COUNT }, (_, index) => {
      const angle = (index / PARTICLE_COUNT) * Math.PI * 2
      const speed = 1.4 + (index % 4) * 0.28
      return {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed + 0.65,
        z: ((index % 3) - 1) * 0.35,
      }
    })
  )

  useFrame((_, delta) => {
    if (!groupRef.current) return

    elapsedRef.current += Math.min(delta, 0.05)
    const t = elapsedRef.current
    const progress = Math.min(t / EFFECT_DURATION, 1)
    const fade = 1 - progress

    groupRef.current.position.y = event.y + progress * 0.65
    groupRef.current.scale.setScalar(0.75 + progress * 0.45)

    particleRefs.current.forEach((particle, index) => {
      if (!particle) return
      const direction = directions.current[index]
      particle.position.set(
        direction.x * t,
        direction.y * t - 1.4 * t * t,
        direction.z * t
      )
      particle.scale.setScalar(Math.max(0.001, fade))
      if (particle.material) particle.material.opacity = fade
    })

    if (t >= EFFECT_DURATION && !completedRef.current) {
      completedRef.current = true
      onComplete(event.id)
    }
  })

  const progress = Math.max(0, Math.min(elapsedRef.current / EFFECT_DURATION, 1))

  return (
    <group ref={groupRef} position={[event.x, event.y, event.z]}>
      {directions.current.map((direction, index) => (
        <mesh
          key={index}
          ref={(node) => { particleRefs.current[index] = node }}
        >
          <sphereGeometry args={[0.075, 7, 6]} />
          <meshBasicMaterial color={particleColor} transparent opacity={1} depthWrite={false} />
        </mesh>
      ))}

      <mesh>
        <sphereGeometry args={[0.13, 10, 8]} />
        <meshBasicMaterial color={particleColor} transparent opacity={0.45} depthWrite={false} />
      </mesh>

      <Html
        position={[0, 1.05, 0]}
        center
        distanceFactor={11}
        style={{ pointerEvents: "none", whiteSpace: "nowrap" }}
      >
        <div
          style={{
            color: labelColor,
            fontFamily: "Arial, sans-serif",
            fontSize: "22px",
            fontWeight: 900,
            textShadow: "0 2px 5px rgba(0,0,0,0.9)",
            textAlign: "center",
            transform: `scale(${1 + Math.sin(progress * Math.PI) * 0.12})`,
          }}
        >
          {event.label}
          {event.bonusLabel && (
            <div style={{ marginTop: 2, color: "#ffe58a", fontSize: 15, letterSpacing: "0.5px" }}>
              {event.bonusLabel}
            </div>
          )}
        </div>
      </Html>
    </group>
  )
}

export default function CollectionEffects({ engine }) {
  const [activeEffects, setActiveEffects] = useState([])
  const seenIds = useRef(new Set())
  const previousNextId = useRef(1)

  useFrame(() => {
    const state = engine.getState()
    const events = state.effects ?? []
    const nextId = state.meta?.nextEffectId ?? 1

    if (nextId < previousNextId.current) {
      seenIds.current.clear()
      setActiveEffects([])
    }
    previousNextId.current = nextId

    const newEvents = events.filter((event) => {
      if (seenIds.current.has(event.id)) return false
      seenIds.current.add(event.id)
      return true
    })

    if (newEvents.length > 0) {
      setActiveEffects((current) => [...current, ...newEvents].slice(-8))
    }
  })

  const removeEffect = (id) => {
    setActiveEffects((current) => current.filter((effect) => effect.id !== id))
  }

  return (
    <>
      {activeEffects.map((event) => (
        <CollectionBurst key={event.id} event={event} onComplete={removeEffect} />
      ))}
    </>
  )
}
