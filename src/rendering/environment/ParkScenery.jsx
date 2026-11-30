import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ENVIRONMENT_CONFIG } from "./EnvironmentConfig";

const { scenery } = ENVIRONMENT_CONFIG;

const FLOWER_COLORS = ["#f4c95d", "#f08b9c", "#f4eee0", "#b8a1e3"];

function Tree({ position, scale = 1, variant = 0 }) {
  const canopySets = [
    ["#4f914b", "#68a653", "#77b85c"],
    ["#477f49", "#5b9c52", "#83b967"],
    ["#568e55", "#75a95b", "#9abd68"],
  ];
  const colors = canopySets[variant % canopySets.length];

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.15, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.22, 2.3, 7]} />
        <meshStandardMaterial color="#79543a" roughness={1} />
      </mesh>

      {/* Layered canopy gives the trees a fuller, less repetitive silhouette. */}
      <mesh position={[0, 2.55, 0]} castShadow>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color={colors[0]} roughness={1} />
      </mesh>
      <mesh position={[-0.55, 2.25, 0.12]} scale={0.68} castShadow>
        <icosahedronGeometry args={[0.82, 1]} />
        <meshStandardMaterial color={colors[1]} roughness={1} />
      </mesh>
      <mesh position={[0.55, 2.2, -0.08]} scale={0.7} castShadow>
        <icosahedronGeometry args={[0.82, 1]} />
        <meshStandardMaterial color={colors[2]} roughness={1} />
      </mesh>
    </group>
  );
}

function Bush({ position, scale = 1, colorVariant = 0 }) {
  const colors = colorVariant % 2
    ? ["#609d4e", "#78ad5b", "#4d8846"]
    : ["#4d8d47", "#6cae55", "#57964b"];

  return (
    <group position={position} scale={scale}>
      {[
        [-0.38, 0, 0],
        [0.05, 0.12, 0.08],
        [0.48, 0, -0.04],
      ].map((p, index) => (
        <mesh key={index} position={p} castShadow>
          <icosahedronGeometry args={[0.48, 1]} />
          <meshStandardMaterial color={colors[index]} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function FlowerPatch({ position, seed = 1 }) {
  const flowers = useMemo(() => {
    let value = seed * 7919 + 23;
    const random = () => {
      value = (value * 16807) % 2147483647;
      return value / 2147483647;
    };

    return Array.from({ length: 9 }, (_, index) => ({
      key: index,
      x: (random() - 0.5) * 1.8,
      z: (random() - 0.5) * 2.4,
      height: 0.22 + random() * 0.16,
      color: FLOWER_COLORS[Math.floor(random() * FLOWER_COLORS.length)],
    }));
  }, [seed]);

  return (
    <group position={position}>
      {flowers.map((flower) => (
        <group key={flower.key} position={[flower.x, 0, flower.z]}>
          <mesh position={[0, flower.height / 2, 0]}>
            <cylinderGeometry args={[0.018, 0.025, flower.height, 5]} />
            <meshStandardMaterial color="#4c8748" />
          </mesh>
          <mesh position={[0, flower.height, 0]}>
            <sphereGeometry args={[0.085, 7, 6]} />
            <meshStandardMaterial
              color={flower.color}
              roughness={0.85}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Bench({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[1.8, 0.14, 0.55]} />
        <meshStandardMaterial color="#b87943" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.98, -0.22]} castShadow>
        <boxGeometry args={[1.8, 0.65, 0.12]} />
        <meshStandardMaterial color="#a86a3c" roughness={0.9} />
      </mesh>
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, 0.32, 0]}>
          <boxGeometry args={[0.12, 0.65, 0.12]} />
          <meshStandardMaterial color="#454b4b" metalness={0.35} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function LampPost({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.055, 0.08, 3.6, 8]} />
        <meshStandardMaterial color="#414b4b" metalness={0.45} roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.65, 0]}>
        <boxGeometry args={[0.48, 0.22, 0.42]} />
        <meshStandardMaterial
          color="#f6df9c"
          emissive="#f6df9c"
          emissiveIntensity={0.18}
        />
      </mesh>
    </group>
  );
}

function ParkFence({ side }) {
  const x = side * 11.5;
  const postPositions = Array.from({ length: 11 }, (_, index) => (
    -scenery.segmentLength / 2 + index * (scenery.segmentLength / 10)
  ));

  return (
    <group position={[x, 0, 0]}>
      {/* Two long wooden rails, repeated with each scenery segment. */}
      {[0.58, 1.05].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[0.13, 0.12, scenery.segmentLength]} />
          <meshStandardMaterial color="#a87549" roughness={1} />
        </mesh>
      ))}

      {postPositions.map((z, index) => (
        <mesh key={index} position={[0, 0.58, z]} castShadow>
          <boxGeometry args={[0.18, 1.25, 0.18]} />
          <meshStandardMaterial color="#8e613e" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function DistantHill({ side }) {
  return (
    <mesh
      position={[side * 27, 1.4, 0]}
      scale={[15, 5, scenery.segmentLength * 0.8]}
    >
      <sphereGeometry args={[1, 12, 8]} />
      <meshStandardMaterial
        color={side > 0 ? "#8dbb78" : "#9bc583"}
        roughness={1}
      />
    </mesh>
  );
}

function ScenerySegment({ initialZ, segmentIndex, engine }) {
  const groupRef = useRef(null);
  const offset = scenery.sideOffset;

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const state = engine.getState();
    if (state.status !== "PLAYING") return;

    groupRef.current.position.z +=
      (state.world?.speed ?? 0) * Math.min(delta, 0.1);

    if (groupRef.current.position.z > scenery.recycleZ) {
      groupRef.current.position.z -=
        scenery.segmentLength * scenery.segmentCount;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, initialZ]}>
      {/* Distant greenery adds depth beyond the immediate path. */}
      <DistantHill side={-1} />
      <DistantHill side={1} />

      {/* Left-side park */}
      <Tree position={[-offset - 2.2, 0, -25]} scale={1.2} variant={segmentIndex} />
      <Tree position={[-offset - 2.0, 0, 16]} scale={0.92} variant={segmentIndex + 1} />
      <Bush position={[-offset, 0.35, -7]} scale={1.1} colorVariant={segmentIndex} />
      <Bush position={[-offset - 0.3, 0.35, 28]} scale={0.85} colorVariant={segmentIndex + 1} />
      <FlowerPatch position={[-offset, 0.02, -18]} seed={segmentIndex * 3 + 1} />
      <FlowerPatch position={[-offset - 0.2, 0.02, 22]} seed={segmentIndex * 5 + 2} />
      <Bench position={[-offset - 1.5, 0, 2]} />
      <LampPost position={[-offset - 0.4, 0, -39]} />

      {/* Right-side park */}
      <Tree position={[offset + 2.2, 0, -9]} scale={1.08} variant={segmentIndex + 1} />
      <Tree position={[offset + 2.0, 0, 31]} scale={1.22} variant={segmentIndex + 2} />
      <Bush position={[offset, 0.35, -30]} scale={1.15} colorVariant={segmentIndex + 1} />
      <Bush position={[offset + 0.2, 0.35, 13]} scale={0.9} colorVariant={segmentIndex} />
      <FlowerPatch position={[offset + 0.1, 0.02, -22]} seed={segmentIndex * 7 + 3} />
      <FlowerPatch position={[offset, 0.02, 20]} seed={segmentIndex * 11 + 4} />
      <Bench position={[offset + 1.5, 0, -1]} />
      <LampPost position={[offset + 0.4, 0, 39]} />

      {/* Park boundary fencing, outside the play area. */}
      <ParkFence side={-1} />
      <ParkFence side={1} />
    </group>
  );
}

export default function ParkScenery({ engine }) {
  const positions = Array.from(
    { length: scenery.segmentCount },
    (_, index) => scenery.startZ + index * scenery.segmentLength
  );

  return (
    <group>
      {positions.map((z, index) => (
        <ScenerySegment
          key={index}
          initialZ={z}
          segmentIndex={index}
          engine={engine}
        />
      ))}
    </group>
  );
}
