export const RACES = {
  human: { name: "Nhân tộc", talent: "Bách Nghệ", description: "Lĩnh ngộ công pháp sơ cấp nhanh hơn." },
  beast: { name: "Yêu tộc", talent: "Dã Tính", description: "Hồi sinh lực sau khi đánh bại yêu thú." },
  spirit: { name: "Linh tộc", talent: "Cảm Linh", description: "Dễ gặp kỳ ngộ liên quan đến linh vật." },
};

export const BLOODLINES = {
  common: { name: "Phổ thông", race: null },
  sword: { name: "Huyền Kiếm", race: "human" },
  fox: { name: "Thanh Hồ", race: "beast" },
  wood: { name: "Mộc Linh", race: "spirit" },
};

export function bloodlinesFor(race) {
  return Object.entries(BLOODLINES).filter(([, bloodline]) => !bloodline.race || bloodline.race === race);
}

export function normalizeAncestry({ appearance, race, bloodline } = {}) {
  const raceCode = Object.hasOwn(RACES, race) ? race : "human";
  return {
    appearance: appearance === "female" ? "female" : "male",
    race: raceCode,
    bloodline: bloodlinesFor(raceCode).some(([code]) => code === bloodline) ? bloodline : "common",
  };
}
