import { normalizeAncestry } from "./ancestry.js";
import { validRootElements } from "./spiritual-roots.js";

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
  luyen_khi: [100, 260, 520, 900, 1500, 2400, 3700, 5600, 8000],
  truc_co: [8000, 16000, 30000, 50000],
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

export function createCharacter({ name, rootCode = DEFAULT_ROOT, rootElements, now = new Date().toISOString(), appearance, race, bloodline }) {
  if (rootElements !== undefined && !validRootElements(rootCode, rootElements)) throw new Error("Hệ linh căn không hợp lệ.");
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
    ...(rootElements !== undefined && rootElements.length ? { rootElements: [...rootElements] } : {}),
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

// Tu vi is accumulated until the player chooses to break through.
export function gainCultivation(character, amount = 100) {
  return { ...character, cultivation: Math.max(0, (character.cultivation ?? 0) + amount),
    levelUp: false, updatedAt: new Date().toISOString() };
}

export function breakthrough(character) {
  const threshold = getCultivationThreshold(character);
  if (threshold === undefined || (character.cultivation ?? 0) < threshold) return null;
  const nextRealm = { luyen_khi: "truc_co", truc_co: "kim_dan" };
  const atLastLevel = character.levelIndex >= getLevelCount(character);
  if (atLastLevel && !nextRealm[character.realmCode]) return null;
  return { ...character, cultivation: character.cultivation - threshold,
    realmCode: atLastLevel ? nextRealm[character.realmCode] : character.realmCode,
    levelIndex: atLastLevel ? 1 : character.levelIndex + 1,
    levelUp: true, updatedAt: new Date().toISOString() };
}

export const CAVE_MEDITATION = Object.freeze({ duration: 10, cultivation: 100, herb: 1 });
// Chỉ là hệ số thử để dựng vòng chơi; chưa phải cân bằng chính thức.
export const MEDITATION_ROOT_PERCENT = Object.freeze({
  thien_linh_can: 110, song_linh_can: 105, tam_linh_can: 100,
  tu_linh_can: 95, ngu_linh_can: 90, bien_di: 100,
});

export function getCaveMeditationReward(character, { thanhTamQuyetEquipped = false } = {}) {
  const percent = Object.hasOwn(MEDITATION_ROOT_PERCENT, character?.rootCode)
    ? MEDITATION_ROOT_PERCENT[character.rootCode] : 100;
  const rootReward = Math.round(CAVE_MEDITATION.cultivation * percent / 100);
  return thanhTamQuyetEquipped === true ? Math.round(rootReward * 1.05) : rootReward;
}

export function completeCaveMeditation(character, activity = character.mapActivity) {
  // Các lượt cũ không lưu thưởng cố định được giữ mức 100 như trước.
  const recorded = activity?.cultivationReward;
  const reward = Number.isSafeInteger(recorded) && recorded >= 1 && recorded <= 1000
    ? recorded : CAVE_MEDITATION.cultivation;
  const inventory = { ...(character.inventory ?? {}) };
  inventory.linh_thao = (inventory.linh_thao ?? 0) + CAVE_MEDITATION.herb;
  return { ...gainCultivation(character, reward), inventory,
    mapActivity: null, mapJournal: `Bế quan hoàn tất · +${reward} tu vi · +${CAVE_MEDITATION.herb} Linh thảo` };
}
