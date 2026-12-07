// Danh mục mẫu dùng xem trước; không cấp hay thực thi hiệu ứng.
export const TECHNIQUE_TYPES = Object.freeze({
  cultivation: "Chủ tu",
  combat: "Chiến kỹ",
  passive: "Thần thông",
  movement: "Thân pháp",
});

export const TECHNIQUES = Object.freeze({
  thanh_tam_quyet: Object.freeze({
    id: "thanh_tam_quyet", name: "Thanh Tâm Quyết", type: "cultivation",
    element: null, description: "Công pháp nhập môn giúp ổn định tâm cảnh và hấp thu linh khí.",
    preview: "Bản thử: khi lắp tăng 5% tu vi bế quan; điều kiện và cân bằng chưa chốt.",
  }),
  thanh_phong_kiem: Object.freeze({
    id: "thanh_phong_kiem", name: "Thanh Phong Kiếm", type: "combat",
    element: null, description: "Kiếm kỹ dự kiến dùng để tấn công một mục tiêu.",
    preview: "Sát thương, linh lực và hồi chiêu chưa được triển khai.",
  }),
  luu_van_bo: Object.freeze({
    id: "luu_van_bo", name: "Lưu Vân Bộ", type: "movement",
    element: null, description: "Thân pháp dự kiến hỗ trợ tu sĩ tránh hiểm.",
    preview: "Cơ chế né tránh và điều kiện sử dụng chưa được triển khai.",
  }),
});

export function trialTechniqueInventoryEntry(state) {
  if (!state?.claimed) return null;
  if (!state.learned) return {
    id: "trial_thanh_tam_scroll", name: "Ngọc giản Thanh Tâm Quyết", type: "Bí tịch",
    rarity: "Chưa phân phẩm", description: "Bí tịch dùng để lĩnh ngộ Thanh Tâm Quyết.",
    quantity: 1, icon: "item-atlas", frame: 6,
  };
  return {
    id: "trial_thanh_tam_technique", name: "Thanh Tâm Quyết", type: "Công pháp",
    rarity: "Chưa phân phẩm", description: `Chủ tu đã lĩnh ngộ · ${state.equipped ? "Đang lắp" : "Chưa lắp"} · Tu vi bế quan +5% khi lắp (thử nghiệm).`,
    quantity: 1, icon: "item-atlas", frame: 6,
  };
}
