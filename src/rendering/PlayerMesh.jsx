import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useAnimations } from "@react-three/drei";
import { SkeletonUtils } from "three-stdlib";
import * as THREE from "three";

import {
  DEFAULT_CHARACTER_ID,
  getCharacterById,
} from "../characters/characterConfig";

const TRANSITION_SECONDS = 0.18;

/**
 * The wrapper remounts the rig when characterId changes.
 * This gives each GLB its own clean AnimationMixer and action map.
 */
export default function PlayerMesh({ engine, presentation = false }) {
  const characterId =
    engine?.getState()?.characterId ?? DEFAULT_CHARACTER_ID;

  return (
    <CharacterRig
      key={characterId}
      engine={engine}
      characterId={characterId}
      presentation={presentation}
    />
  );
}

function CharacterRig({ engine, characterId, presentation }) {
  const groupRef = useRef(null);
  const activeAction = useRef(null);
  const activeClip = useRef(null);
  const wasAirborne = useRef(false);
  const landingActive = useRef(false);
  const previousX = useRef(null);
  const lateralVelocity = useRef(0);

  const character = getCharacterById(characterId);
  const clips = character.animations;

  const { scene, animations } = useGLTF(character.modelPath);

  // Clone the scene and clips so animation changes never mutate cached GLTF data.
  const clonedScene = useMemo(
    () => SkeletonUtils.clone(scene),
    [scene]
  );

  const processedAnimations = useMemo(() => {
    return animations.map((originalClip) => {
      const clip = originalClip.clone();

      // Remove forward translation from running; the engine controls movement.
      if (clip.name !== clips.running) return clip;

      const hipsTrack = clip.tracks.find(
        (track) =>
          track.name.toLowerCase().includes("hips") &&
          track.name.endsWith(".position")
      );

      if (hipsTrack) {
        const values = hipsTrack.values;
        const initialZ = values[2];

        for (let i = 2; i < values.length; i += 3) {
          values[i] = initialZ;
        }
      } else {
        console.warn(
          `Could not find the hips position track in ${character.name}'s running clip.`
        );
      }

      return clip;
    });
  }, [animations, clips.running, character.name]);

  // Important: bind the mixer directly to this character's cloned GLB scene.
  // This avoids bone-track binding problems when switching between different rigs.
  const { actions } = useAnimations(processedAnimations, clonedScene);

  useFrame((_, delta) => {
    if (!engine || !groupRef.current || !actions) return;

    const state = engine.getState();
    const player = state.player;
    if (!player) return;

    const group = groupRef.current;
    const isPlaying = state.status === "PLAYING";
    const isAirborne = !player.isGrounded;

    // Estimate lateral movement from the engine's smoothed lane position.
    // This creates a small body lean while changing lanes without changing
    // the actual movement physics or player position.
    if (previousX.current === null) {
      previousX.current = player.positionX;
    }

    const safeFrameDelta = Math.max(delta, 0.001);
    const measuredLateralVelocity =
      (player.positionX - previousX.current) / safeFrameDelta;

    previousX.current = player.positionX;

    const velocityBlend = 1 - Math.exp(-12 * safeFrameDelta);
    lateralVelocity.current +=
      (measuredLateralVelocity - lateralVelocity.current) * velocityBlend;

    if (presentation) {
      group.position.set(0, -1.25, 0);
      // Result-card camera is in front of the model; use the same forward
      // orientation as the working main-menu character preview.
      group.rotation.set(0, 0, 0);
      group.visible = true;
      wasAirborne.current = false;
      landingActive.current = false;
      previousX.current = player.positionX;
      lateralVelocity.current = 0;
    } else if (state.status === "WIN" || state.status === "GAME_OVER") {
      group.visible = false;
    } else {
      group.visible = true;
      group.position.set(player.positionX, player.y + 1, 0);

      // Lean gently into lane changes. The value is derived from actual
      // horizontal movement, so the lean settles naturally when the player
      // reaches the target lane.
      const normalizedLateralSpeed = THREE.MathUtils.clamp(
        lateralVelocity.current / 24,
        -1,
        1
      );
      const laneLeanTarget = -normalizedLateralSpeed * 0.16;

      // Add a small forward lean while airborne, but keep it restrained.
      const jumpLeanTarget = THREE.MathUtils.clamp(player.y * 0.045, 0, 0.12);

      const rotationBlend = 1 - Math.exp(-10 * safeFrameDelta);
      group.rotation.z +=
        (laneLeanTarget - group.rotation.z) * rotationBlend;
      group.rotation.x +=
        (jumpLeanTarget - group.rotation.x) * rotationBlend;
    }

    // Detect the end of a jump and play the landing clip once.
    if (isPlaying && isAirborne) {
      wasAirborne.current = true;
    }

    if (isPlaying && player.isGrounded && wasAirborne.current) {
      landingActive.current = true;
      wasAirborne.current = false;
    }

    let nextClip;

    if (state.status === "WIN") {
      nextClip = clips.victory;
    } else if (state.status === "GAME_OVER") {
      nextClip = clips.falling;
    } else if (isPlaying && isAirborne) {
      nextClip = clips.jumping;
      landingActive.current = false;
    } else if (isPlaying && landingActive.current) {
      const landingAction = actions[clips.landing];

      if (
        activeClip.current === clips.landing &&
        landingAction?.paused
      ) {
        landingActive.current = false;
        nextClip = clips.running;
      } else {
        nextClip = clips.landing;
      }
    } else {
      // Grounded gameplay always uses the running animation, including the
      // first frame after Play. Do not transition to idle at game start.
      nextClip = clips.running;

      if (!isPlaying) {
        landingActive.current = false;
        wasAirborne.current = false;
        lateralVelocity.current = 0;
        previousX.current = player.positionX;
      }
    }

    if (!nextClip || nextClip === activeClip.current) return;

    const nextAction = actions[nextClip];

    if (!nextAction) {
      console.error(
        `Missing animation "${nextClip}" for ${character.name}. Available clips:`,
        Object.keys(actions)
      );
      return;
    }

    // Running/victory loop continuously. Jump, landing and falling play once
    // and hold their final pose until the next gameplay state transition.
    const isLooping =
      nextClip === clips.idle ||
      nextClip === clips.running ||
      nextClip === clips.victory;

    activeAction.current?.fadeOut(TRANSITION_SECONDS);

    nextAction.reset();
    nextAction.enabled = true;
    nextAction.paused = false;
    nextAction.setEffectiveTimeScale(1);
    nextAction.setEffectiveWeight(1);
    nextAction.setLoop(
      isLooping ? THREE.LoopRepeat : THREE.LoopOnce,
      isLooping ? Infinity : 1
    );
    nextAction.clampWhenFinished = !isLooping;
    nextAction.fadeIn(TRANSITION_SECONDS).play();

    activeAction.current = nextAction;
    activeClip.current = nextClip;
  });

  return (
    <group ref={groupRef} rotation={[0, Math.PI, 0]}>
      <primitive object={clonedScene} scale={0.015} />
    </group>
  );
}

useGLTF.preload("/models/characters/alex/alex.glb");
useGLTF.preload("/models/characters/claire/claire.glb");
