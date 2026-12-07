// Danh mục thiết kế mẫu; không tự cấp, lưu hoặc áp dụng hiệu ứng.
// ID chủng tộc, huyết mạch và loại linh căn giữ nguyên theo save hiện tại.
export const ELEMENT_CONTENT = Object.freeze({
  kim: { name: "Kim", theme: "Sắc bén, kiên định" },
  moc: { name: "Mộc", theme: "Sinh trưởng, hồi phục" },
  thuy: { name: "Thủy", theme: "Nhu hòa, thích ứng" },
  hoa: { name: "Hỏa", theme: "Bộc phát, nhiệt lực" },
  tho: { name: "Thổ", theme: "Vững chắc, phòng hộ" },
});

export const ROOT_CONTENT = Object.freeze({
  thien_linh_can: { name: "Thiên linh căn", elementCount: 1, theme: "Chuyên tâm một hệ" },
  song_linh_can: { name: "Song linh căn", elementCount: 2, theme: "Kết hợp hai hệ" },
  tam_linh_can: { name: "Tam linh căn", elementCount: 3, theme: "Cân bằng ba hệ" },
  tu_linh_can: { name: "Tứ linh căn", elementCount: 4, theme: "Thích ứng nhiều hệ" },
  ngu_linh_can: { name: "Ngũ linh căn", elementCount: 5, theme: "Đủ năm hệ ngũ hành" },
  bien_di: { name: "Biến dị", elementCount: null, theme: "Hệ đặc biệt; quy tắc chưa chốt" },
});

export const TALENT_CONTENT = Object.freeze({
  bach_nghe: { name: "Bách Nghệ", race: "human", proposal: "Hỗ trợ lĩnh ngộ công pháp sơ cấp." },
  da_tinh: { name: "Dã Tính", race: "beast", proposal: "Hỗ trợ hồi phục sau khi chiến thắng yêu thú." },
  cam_linh: { name: "Cảm Linh", race: "spirit", proposal: "Hỗ trợ gặp kỳ ngộ liên quan linh vật." },
});

export const RACE_CONTENT = Object.freeze({
  human: { name: "Nhân tộc", talentId: "bach_nghe", theme: "Đa dạng và thích ứng" },
  beast: { name: "Yêu tộc", talentId: "da_tinh", theme: "Sức sống và bản năng" },
  spirit: { name: "Linh tộc", talentId: "cam_linh", theme: "Gần gũi linh khí thiên địa" },
});

export const BLOODLINE_CONTENT = Object.freeze({
  common: { name: "Phổ thông", race: null, proposal: "Không có hiệu ứng huyết mạch đặc biệt." },
  sword: { name: "Huyền Kiếm", race: "human", proposal: "Sau thức tỉnh, hỗ trợ kiếm đạo." },
  fox: { name: "Thanh Hồ", race: "beast", proposal: "Sau thức tỉnh, hỗ trợ thân pháp hoặc cảm nhận." },
  wood: { name: "Mộc Linh", race: "spirit", proposal: "Sau thức tỉnh, hỗ trợ sinh trưởng hoặc hồi phục." },
});
