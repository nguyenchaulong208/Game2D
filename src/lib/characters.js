import { normalizeAncestry } from "./ancestry.js";

export const REALM_NAMES = {
  luyen_khi: "Luyện Khí",
  truc_co: "Trúc Cơ",
  kim_dan: "Kim Đan",
};

export const LEVEL_COUNTS = {
  luyen_khi: 9,
  truc_co: 4,
  kim_dan: 4,
};

const LEVEL_THRESHOLDS = {
  luyen_khi: [100, 260, 520, 900, 1500, 2400, 3700, 5600],
  truc_co: [8000, 16000, 30000],
  kim_dan: [50000, 100000, 200000],
};

export const ROOT_NAMES = {
  bien_di: "Biến dị",
  thien_linh_can: "Thiên linh căn",
  song_linh_can: "Song linh căn",
  tam_linh_can: "Tam linh căn",
  tu_linh_can: "Tứ linh căn",
  ngu_linh_can: "Ngũ linh căn",
};

export const DEFAULT_ROOT = "tam_linh_can";

export function createId() {
  return globalThis.crypto?.randomUUID?.()
    ?? `char-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createCharacter({ name, rootCode = DEFAULT_ROOT, now = new Date().toISOString(), appearance, race, bloodline }) {
  const safeName = String(name ?? "").trim() || "Đệ tử";
  const realmCode = "luyen_khi";
  const levelIndex = 1;

  return {
    id: createId(),
    name: safeName,
    ...normalizeAncestry({ appearance, race, bloodline }),
    realmCode,
    levelIndex,
    rootCode,
    talent: 50,
    cultivation: 0,
    isCustomized: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function getRealmName(code) {
  return REALM_NAMES[code] ?? "Luyện Khí";
}

export function getRootName(code) {
  return ROOT_NAMES[code] ?? "Tam linh căn";
}

export function getLevelCount(character) {
  return LEVEL_COUNTS[character.realmCode] ?? 1;
}

export function levelLabel(character) {
  return `${getRealmName(character.realmCode)} · Bậc ${character.levelIndex}/${getLevelCount(character)}`;
}

export function getCultivationThreshold({ realmCode, levelIndex }) {
  return LEVEL_THRESHOLDS[realmCode]?.[levelIndex - 1];
}

export function gainCultivation(character, amount = 100) {
  let cultivation = character.cultivation + amount;
  let levelIndex = character.levelIndex;
  const maxLevel = getLevelCount(character);

  while (levelIndex < maxLevel) {
    const threshold = getCultivationThreshold({ realmCode: character.realmCode, levelIndex });
    if (threshold === undefined || cultivation < threshold) break;

    cultivation -= threshold;
    levelIndex += 1;
  }

  return {
    ...character,
    cultivation,
    levelIndex,
    levelUp: levelIndex > character.levelIndex,
    updatedAt: new Date().toISOString(),
  };
}