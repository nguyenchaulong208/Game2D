// Danh mục cấu trúc dựa trên Assets/Canh Gioi/Canh-Gioi.json.
// Không chứa ngưỡng tu vi hay tự thay đổi dữ liệu máy chủ.
export const REALMS = Object.freeze([
  ["luyen_khi", "Luyện Khí"], ["truc_co", "Trúc Cơ"], ["kim_dan", "Kim Đan"],
  ["nguyen_anh", "Nguyên Anh"], ["hoa_than", "Hóa Thần"], ["luyen_hu", "Luyện Hư"],
  ["hop_the", "Hợp Thể"], ["dai_thua", "Đại Thừa"], ["do_kiep", "Độ Kiếp"],
  ["chan_tien", "Chân Tiên"], ["thien_tien", "Thiên Tiên"], ["kim_tien", "Kim Tiên"],
  ["thai_at_kim_tien", "Thái Ất Kim Tiên"], ["dai_la_kim_tien", "Đại La Kim Tiên"],
  ["tien_ton", "Tiên Tôn"], ["tien_de", "Tiên Đế"],
].map(([code, name]) => Object.freeze({ code, name })));

export function describeRealm(level) {
  const realm = REALMS.find(item => item.code === level?.cultivation_realms?.code);
  const index = level?.level_index;
  if (!realm || level.cultivation_realms.levels_count !== 9
    || !Number.isInteger(index) || index < 1 || index > 9) return null;
  const phase = ["Sơ kỳ", "Trung kỳ", "Hậu kỳ"][Math.floor((index - 1) / 3)];
  return `${realm.name} · ${phase} · Tầng ${(index - 1) % 3 + 1}`;
}

export function formatCultivation(value) {
  if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) return value.toLocaleString("vi-VN");
  if (typeof value === "string" && /^\d+$/.test(value)) return value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return "Chưa xác định";
}
