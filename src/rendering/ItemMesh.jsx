
import { useEffect, useRef } from "react"
import { useFrame, useLoader } from "@react-three/fiber"
import { TextureLoader, DoubleSide, SRGBColorSpace } from "three"

const SPAWN_Z = -120
const NEAR_Z = 0

// Distance-based scaling
const FAR_SIZE = 2.2
const NEAR_SIZE = 1.0

// Global collectible size multiplier
const ITEM_SCALE = 1.3

// Vertical compensation for the increased size
const GROUND_OFFSET_FACTOR = 0.75

export default function ItemMesh({ item, world }) {
  const groupRef = useRef()
  const glowRef = useRef()
  const ringRef = useRef()

  const texture = useLoader(TextureLoader, item.asset)
  const animationOffset = useRef(Math.random() * Math.PI * 2)

  useEffect(() => {
    texture.colorSpace = SRGBColorSpace
    texture.needsUpdate = true
  }, [texture])

  const isHealthy = item.category === "healthy"
  const accentColor = isHealthy ? "#43b96b" : "#dc5148"

  useFrame(({ clock }) => {
    if (!groupRef.current) return

    const time = clock.elapsedTime + animationOffset.current
    const laneX = world.lanePositions[item.laneIndex + 1]

    // Calculate distance-based scaling
    const progress = Math.max(
      0,
      Math.min(1, (item.z - SPAWN_Z) / (NEAR_Z - SPAWN_Z))
    )

    const distanceScale =
      FAR_SIZE + (NEAR_SIZE - FAR_SIZE) * progress

    // Apply global size multiplier
    const finalScale = distanceScale * ITEM_SCALE

    groupRef.current.scale.setScalar(finalScale)

    // Compensate for increased size to maintain ground clearance
    const scaleOffset =
      (finalScale - distanceScale) * GROUND_OFFSET_FACTOR

    // Position
    groupRef.current.position.x = laneX ?? 0
    groupRef.current.position.z = item.z
    groupRef.current.position.y =
      item.y + scaleOffset + Math.sin(time * 2) * 0.15

    // Rotation animation
    groupRef.current.rotation.y = Math.sin(time * 1.5) * 0.15
    groupRef.current.rotation.z = Math.sin(time) * 0.04

    // Glow animation
    if (glowRef.current) {
      glowRef.current.material.opacity =
        0.08 + Math.sin(time * 3) * 0.015
    }

    // Ring animation
    if (ringRef.current) {
      ringRef.current.rotation.z = time * 0.2
      ringRef.current.scale.setScalar(
        1 + Math.sin(time * 3) * 0.02
      )
    }
  })

  return (
    <group ref={groupRef} position={[0, item.y, item.z]}>

      {/* Light inner disc */}
      <mesh position={[0, 0, -0.09]}>
        <circleGeometry args={[0.82, 48]} />
        <meshBasicMaterial
          color="#f7f8f2"
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Dark charcoal outline */}
      <mesh position={[0, 0, -0.055]}>
        <torusGeometry args={[0.9, 0.065, 10, 56]} />
        <meshBasicMaterial
          color="#202b25"
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Category colour glow */}
      <mesh
        ref={glowRef}
        position={[0, 0, -0.04]}
      >
        <circleGeometry args={[0.95, 48]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.08}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Animated category ring */}
      <mesh
        ref={ringRef}
        position={[0, 0, -0.025]}
      >
        <torusGeometry args={[0.83, 0.035, 8, 48]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.7}
          depthWrite={false}
        />
      </mesh>

      {/* Original full-colour collectible artwork */}
      <mesh>
        <planeGeometry args={[1.5, 1.5]} />
        <meshBasicMaterial
          map={texture}
          transparent
          alphaTest={0.02}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>

    </group>
  )
}
