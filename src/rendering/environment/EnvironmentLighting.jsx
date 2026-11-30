export default function EnvironmentLighting() {
  return (
    <>
      {/* Soft sky/ground fill keeps shaded areas readable. */}
      <hemisphereLight
        skyColor="#c9e7ff"
        groundColor="#78945d"
        intensity={0.9}
      />

      {/* Warm sunlight: the main source for the park's daytime look. */}
      <directionalLight
        castShadow
        position={[-24, 32, 18]}
        intensity={2.0}
        color="#fff0d5"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={32}
        shadow-camera-bottom={-24}
        shadow-camera-near={1}
        shadow-camera-far={100}
        shadow-bias={-0.00015}
        shadow-normalBias={0.025}
      />

      {/* Gentle cool fill prevents the park from looking too contrasty. */}
      <directionalLight
        position={[18, 12, -30]}
        intensity={0.35}
        color="#c4dcff"
      />

      {/* A simple stylized sun disc in the distant sky. */}
      <mesh position={[-34, 30, -145]}>
        <sphereGeometry args={[7, 24, 16]} />
        <meshBasicMaterial color="#ffe5a3" />
      </mesh>

      {/* Soft distant cloud clusters; decorative and stationary. */}
      <group position={[0, 0, -150]}>
        <Cloud position={[-22, 23, -8]} scale={1.25} />
        <Cloud position={[10, 27, -18]} scale={1.55} />
        <Cloud position={[34, 21, -5]} scale={1.05} />
      </group>
    </>
  );
}

function Cloud({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      {[
        [-1.15, 0, 0, 1.0],
        [0, 0.38, 0, 1.25],
        [1.15, 0.05, 0, 0.9],
        [0.35, -0.12, 0.18, 1.0],
      ].map(([x, y, z, size], index) => (
        <mesh key={index} position={[x, y, z]} scale={size}>
          <sphereGeometry args={[1.2, 16, 12]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.72}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
