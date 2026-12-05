const SAVE_KEY = "game2d.save.v1";
const SAVE_VERSION = 1;

function defaultSave() {
  return {
    version: SAVE_VERSION,
    activeCharacterId: null,
    characters: [],
  };
}

export function loadGameSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();

    const parsed = JSON.parse(raw);
    if (parsed?.version !== SAVE_VERSION || !Array.isArray(parsed.characters)) {
      return defaultSave();
    }

    return {
      ...defaultSave(),
      ...parsed,
      characters: parsed.characters.filter((character) => character && character.id),
    };
  } catch {
    return defaultSave();
  }
}

export function persistGameSave(save) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}

export function getActiveCharacter(save) {
  return save.characters.find((character) => character.id === save.activeCharacterId)
    ?? save.characters[0]
    ?? null;
}

export function createCharacterAndSave(character) {
  const save = loadGameSave();
  save.characters.push(character);
  save.activeCharacterId = character.id;
  persistGameSave(save);
  return save;
}