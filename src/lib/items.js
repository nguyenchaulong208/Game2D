// Stable keys preserve the existing inventory save format; definitions do not grant items.
export const ITEM_CATEGORIES = Object.freeze([
  'Tất cả', 'Tiền tệ', 'Nguyên liệu', 'Đan dược', 'Bí tịch',
  'Trang bị', 'Pháp bảo', 'Vật phẩm nhiệm vụ', 'Vật phẩm đặc biệt',
]);

const define = (id, name, type, rarity, description, frame) => Object.freeze({
  id, name, type, rarity, description, icon: 'item-atlas', frame,
  functionality: 'Công dụng đang phát triển.',
});

export const ITEMS = Object.freeze({
  linh_thach: define('linh_thach', 'Linh Thạch', 'Tiền tệ', 'Phàm phẩm', 'Linh thạch chứa linh khí, dự kiến dùng để giao dịch và nâng cấp.', 0),
  linh_thao: Object.freeze({ ...define('linh_thao', 'Linh Thảo', 'Nguyên liệu', 'Phàm phẩm', 'Linh thảo hấp thu linh khí, nguyên liệu cho các tính năng tương lai.', 1), icon: 'item-linh-thao', frame: undefined }),
  yeu_dan: define('yeu_dan', 'Yêu Đan', 'Nguyên liệu', 'Hoàng phẩm', 'Tinh hoa của yêu thú, dự kiến dùng trong chế tạo hoặc nhiệm vụ.', 2),
  linh_quang: define('linh_quang', 'Linh Quặng', 'Nguyên liệu', 'Phàm phẩm', 'Quặng chứa linh khí, dự kiến dùng để chế tạo và nâng cấp.', 3),
  hoi_linh_dan: define('hoi_linh_dan', 'Hồi Linh Đan', 'Đan dược', 'Hoàng phẩm', 'Đan dược dự kiến giúp khôi phục linh lực.', 4),
  tu_khi_dan: define('tu_khi_dan', 'Tụ Khí Đan', 'Đan dược', 'Hoàng phẩm', 'Đan dược dự kiến hỗ trợ quá trình tu luyện.', 5),
  ngoc_gian_thanh_van: define('ngoc_gian_thanh_van', 'Ngọc Giản Thanh Vân', 'Bí tịch', 'Hoàng phẩm', 'Ngọc giản lưu lại công pháp để lĩnh ngộ trong tương lai.', 6),
  thanh_truc_kiem: define('thanh_truc_kiem', 'Thanh Trúc Kiếm', 'Trang bị', 'Hoàng phẩm', 'Kiếm dành cho tu sĩ nhập môn; chỉ số và trang bị sẽ được bổ sung sau.', 7),
  thanh_van_phap_bao: define('thanh_van_phap_bao', 'Thanh Vân Pháp Bào', 'Trang bị', 'Hoàng phẩm', 'Pháp bào dành cho tu sĩ nhập môn; công dụng sẽ được bổ sung sau.', 8),
  ho_lo_duong_linh: define('ho_lo_duong_linh', 'Hồ Lô Dưỡng Linh', 'Pháp bảo', 'Hoàng phẩm', 'Pháp bảo dự kiến hỗ trợ hồi phục linh lực.', 9),
  son_mon_lenh: define('son_mon_lenh', 'Sơn Môn Lệnh', 'Vật phẩm nhiệm vụ', 'Phàm phẩm', 'Lệnh bài liên quan đến nhiệm vụ tông môn.', 10),
  bi_canh_lenh: define('bi_canh_lenh', 'Bí Cảnh Lệnh', 'Vật phẩm đặc biệt', 'Hoàng phẩm', 'Lệnh bài dự kiến dùng để mở hoặc tham gia bí cảnh.', 11),
  bua_ho_bao: Object.freeze({ ...define('bua_ho_bao', 'Bùa Hộ Bảo', 'Vật phẩm đặc biệt', 'Hoàng phẩm', 'Bùa dự kiến bảo vệ vật phẩm trong một số thử thách.', 0), icon: 'item-bua-ho-bao', frame: undefined }),
});

export function inventoryEntries(inventory = {}) {
  return Object.entries(inventory ?? {})
    .filter(([, quantity]) => Number.isSafeInteger(quantity) && quantity > 0)
    .map(([id, quantity]) => ({
      ...(ITEMS[id] ?? { id, name: 'Vật phẩm chưa xác định', type: 'Chưa phân loại', rarity: 'Chưa xác định', description: 'Dữ liệu vật phẩm này chưa có trong phiên bản hiện tại.', icon: 'item-unknown' }),
      quantity,
    }));
}
