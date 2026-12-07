// Item IDs match the keys already stored in character.inventory.
export const ITEMS = Object.freeze({
  linh_thao: Object.freeze({
    id: 'linh_thao', name: 'Linh Thảo', type: 'Nguyên liệu', rarity: 'Phàm phẩm',
    description: 'Linh thảo hấp thu linh khí. Nguyên liệu cho các tính năng trong tương lai.',
    icon: 'item-linh-thao',
  }),
});

export function inventoryEntries(inventory = {}) {
  return Object.entries(inventory ?? {})
    .filter(([, quantity]) => Number.isSafeInteger(quantity) && quantity > 0)
    .map(([id, quantity]) => ({
      ...(ITEMS[id] ?? { id, name: 'Vật phẩm chưa xác định', type: 'Chưa phân loại', rarity: 'Chưa xác định', description: 'Dữ liệu vật phẩm này chưa có trong phiên bản hiện tại.', icon: 'item-unknown' }),
      quantity,
    }));
}
