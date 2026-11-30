import {
  CHARACTER_CATALOG,
  DEFAULT_CHARACTER_ID,
  getCharacterById,
  getAvailableCharacters,
} from "./characterCatalog";

export {
  CHARACTER_CATALOG,
  DEFAULT_CHARACTER_ID,
  getCharacterById,
  getAvailableCharacters,
};

export function normalizeCharacterId(characterId) {
  return CHARACTER_CATALOG[characterId] ? characterId : DEFAULT_CHARACTER_ID;
}
