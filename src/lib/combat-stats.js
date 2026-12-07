// Thông số thử nghiệm, tính từ cảnh giới; chưa dùng để xử lý trận đấu.
const REALMS = Object.freeze({
  luyen_khi: { offset: 0, levels: 9 },
  truc_co: { offset: 9, levels: 4 },
  kim_dan: { offset: 13, levels: 4 },
});

export function calculateCombatStats(character, { trialSwordEquipped = false } = {}) {
  const realm = REALMS[character?.realmCode] ?? REALMS.luyen_khi;
  const level = Number.isInteger(character?.levelIndex)
    ? Math.max(1, Math.min(realm.levels, character.levelIndex)) : 1;
  const progression = realm.offset + level - 1;
  const attackBase = 10 + progression * 3;
  const attackBonus = trialSwordEquipped === true ? 12 : 0;
  return {
    maxHealth: 100 + progression * 20,
    maxMana: 50 + progression * 10,
    attackBase,
    attackBonus,
    attack: attackBase + attackBonus,
    defense: 5 + progression * 2,
    speed: 10 + progression,
    perception: 10 + progression,
    criticalChance: 5,
  };
}

// Linh căn hiện chỉ ghi loại, chưa lưu từng hệ ngũ hành.
export const ELEMENTS = Object.freeze(["Kim", "Mộc", "Thủy", "Hỏa", "Thổ"]);
