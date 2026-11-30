import { useEffect, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
import { SkeletonUtils } from "three-stdlib";
import * as THREE from "three";
import { getCharacterById } from "../characters/characterConfig";

function CharacterModel({ character }) {
  const { scene, animations } = useGLTF(character.modelPath);
  const clonedScene = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { actions } = useAnimations(animations, clonedScene);

  useMemo(() => {
    const previewAction = actions?.[character.previewAnimation];
    if (!previewAction) {
      console.error(
        `Preview animation "${character.previewAnimation}" not found for ${character.name}.`,
        Object.keys(actions ?? {})
      );
      return;
    }

    previewAction.reset();
    previewAction.enabled = true;
    previewAction.setLoop(THREE.LoopRepeat, Infinity);
    previewAction.clampWhenFinished = false;
    previewAction.setEffectiveTimeScale(1);
    previewAction.setEffectiveWeight(1);
    previewAction.play();

    return () => previewAction.stop();
  }, [actions, character.previewAnimation]);

  return (
    <group
      position={character.preview.position}
      rotation={character.preview.rotation}
      scale={character.preview.scale}
    >
      <primitive object={clonedScene} />
    </group>
  );
}

export default function CharacterPreview({ characterId }) {
  const character = getCharacterById(characterId);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{
        position: character.preview.cameraPosition,
        fov: character.preview.cameraFov,
      }}
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#17213b"]} />
      <ambientLight intensity={1.2} />
      <directionalLight position={[3, 6, 5]} intensity={2} />
      <directionalLight
        position={[-4, 2, -3]}
        intensity={0.8}
        color="#8aa8ff"
      />
      <CharacterModel character={character} />
    </Canvas>
  );
}

useGLTF.preload("/models/characters/alex/alex.glb");
useGLTF.preload("/models/characters/claire/claire.glb");
