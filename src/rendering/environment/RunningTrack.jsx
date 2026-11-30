import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ENVIRONMENT_CONFIG } from "./EnvironmentConfig";

const { track } = ENVIRONMENT_CONFIG;

function TrackSegment({ initialZ, engine, segmentIndex }) {
  const groupRef = useRef(null);

  // Deterministic small surface details. They are generated once per segment,
  // not on every render or animation frame.
  const gravelDetails = useMemo(() => {
    let seed = segmentIndex + 17;
    const random = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    return Array.from({ length: 95 }, (_, index) => ({
      key: index,
      x: (random() - 0.5) * (track.width - 0.9),
      z: (random() - 0.5) * (track.segmentLength - 2),
      scale: 0.025 + random() * 0.045,
      shade: random(),
    }));
  }, [segmentIndex]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const state = engine.getState();
    if (state.status !== "PLAYING") return;

    const speed = state.world?.speed ?? 0;
    groupRef.current.position.z += speed * Math.min(delta, 0.1);

    if (groupRef.current.position.z > track.recycleZ) {
      groupRef.current.position.z -= track.segmentLength * track.segmentCount;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, initialZ]}>
      {/* Grass base beneath the path. */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.12, 0]}
        receiveShadow
      >
        <planeGeometry args={[100, track.segmentLength]} />
        <meshStandardMaterial color="#78a85c" roughness={1} />
      </mesh>

      {/* Slightly irregular-looking natural jogging path. */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.045, 0]}
        receiveShadow
      >
        <planeGeometry args={[track.width, track.segmentLength]} />
        <meshStandardMaterial
          color={track.color}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* Narrow, lighter shoulders at both sides of the trail. */}
      {[-1, 1].map((side) => (
        <mesh
          key={`shoulder-${side}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[side * (track.width / 2 - 0.28), -0.025, 0]}
        >
          <planeGeometry args={[0.48, track.segmentLength]} />
          <meshStandardMaterial color="#d1c3a8" roughness={1} />
        </mesh>
      ))}

      {/* Soft outer path edges. */}
      {[-1, 1].map((side) => (
        <mesh
          key={`edge-${side}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[side * (track.width / 2 - 0.04), -0.018, 0]}
        >
          <planeGeometry args={[0.08, track.segmentLength]} />
          <meshStandardMaterial color={track.edgeColor} roughness={1} />
        </mesh>
      ))}

      {/* Very subtle seams mark the three gameplay lanes without looking
          like an athletics track. */}
      {[-1.5, 1.5].map((x) => (
        <mesh
          key={`lane-seam-${x}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[x, -0.016, 0]}
        >
          <planeGeometry args={[0.035, track.segmentLength]} />
          <meshStandardMaterial
            color="#9d8e76"
            transparent
            opacity={0.34}
            roughness={1}
          />
        </mesh>
      ))}

      {/* Small, low-profile gravel flecks to break up the flat surface. */}
      {gravelDetails.map((detail) => (
        <mesh
          key={detail.key}
          position={[detail.x, -0.012, detail.z]}
          rotation={[-Math.PI / 2, 0, detail.shade * Math.PI]}
          scale={detail.scale}
        >
          <circleGeometry args={[1, 5]} />
          <meshBasicMaterial
            color={detail.shade > 0.5 ? "#8f806b" : "#e0d4bd"}
            transparent
            opacity={0.42}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function RunningTrack({ engine }) {
  const positions = Array.from(
    { length: track.segmentCount },
    (_, index) => track.startZ + index * track.segmentLength
  );

  return (
    <group>
      {positions.map((z, index) => (
        <TrackSegment
          key={index}
          initialZ={z}
          segmentIndex={index}
          engine={engine}
        />
      ))}
    </group>
  );
}
