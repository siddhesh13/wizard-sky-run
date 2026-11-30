/**
 * Playable character definitions.
 * Keep asset paths and Mixamo clip names here, not in menu/gameplay logic.
 */
export const CHARACTER_CATALOG = {
  alex: {
    id: "alex",
    name: "Alex",
    description: "Boy",
    genderLabel: "BOY",
    modelPath: "/models/characters/alex/alex.glb",
    previewAnimation: "AJ_Swing Dancing",
    animations: {
      idle: "AJ_Breathing Idle",
      running: "AJ_Running",
      jumping: "AJ_Jumping Up",
      landing: "AJ_Standing Jump Running Landing",
      falling: "AJ_Falling Down",
      victory: "AJ_Swing Dancing",
    },
    preview: {
      scale: 0.015,
      position: [0, -1.2, 0],
      rotation: [0, 0, 0],
      cameraPosition: [0, 1.1, 6.2],
      cameraFov: 34,
    },
  },
  claire: {
    id: "claire",
    name: "Claire",
    description: "Girl",
    genderLabel: "GIRL",
    modelPath: "/models/characters/claire/claire.glb",
    previewAnimation: "Claire_Standing Greeting",
    animations: {
      idle: "Claire_Standing Greeting",
      running: "Claire_Running",
      jumping: "Claire_Jumping Up",
      landing: "Claire_Standing Jump Running Landing",
      falling: "Claire_Falling Down",
      victory: "Claire_Salsa Dancing",
    },
    preview: {
      scale: 0.015,
      position: [0, -1.2, 0],
      rotation: [0, 0, 0],
      cameraPosition: [0, 1.1, 6.2],
      cameraFov: 34,
    },
  },
};

export const DEFAULT_CHARACTER_ID = "alex";

export function getCharacterById(characterId) {
  return CHARACTER_CATALOG[characterId] ?? CHARACTER_CATALOG[DEFAULT_CHARACTER_ID];
}

export function getAvailableCharacters() {
  return Object.values(CHARACTER_CATALOG);
}
