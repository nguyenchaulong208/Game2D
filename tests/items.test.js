import test from 'node:test';
import assert from 'node:assert/strict';
import { inventoryEntries, ITEM_CATEGORIES, ITEMS } from '../src/lib/items.js';

test('danh mục vật phẩm bao phủ tám nhóm với ID ổn định', () => {
  const categories = ITEM_CATEGORIES.filter(category => category !== 'Tất cả');
  assert.equal(categories.length, 8);
  assert.equal(new Set(categories).size, 8);
  for (const [id, item] of Object.entries(ITEMS)) {
    assert.equal(item.id, id);
    assert.ok(categories.includes(item.type), `${id} có nhóm không hợp lệ`);
  }
  for (const category of categories) {
    assert.ok(Object.values(ITEMS).some(item => item.type === category), `${category} chưa có vật phẩm mẫu`);
  }
});

test('túi đồ chỉ hiển thị vật phẩm sở hữu với số lượng hợp lệ', () => {
  const inventory = { linh_thao: 3, yeu_dan: 0, linh_quang: -1, hoi_linh_dan: 1.5, tu_khi_dan: '2' };
  const entries = inventoryEntries(inventory);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].id, 'linh_thao');
  assert.equal(entries[0].quantity, 3);
  assert.deepEqual(inventory, { linh_thao: 3, yeu_dan: 0, linh_quang: -1, hoi_linh_dan: 1.5, tu_khi_dan: '2' });
  assert.deepEqual(inventoryEntries(), []);
});

test('vật phẩm chưa nhận diện vẫn giữ ID và số lượng để hiển thị dự phòng', () => {
  const [item] = inventoryEntries({ vat_pham_cu: 7 });
  assert.equal(item.id, 'vat_pham_cu');
  assert.equal(item.quantity, 7);
  assert.equal(item.name, 'Vật phẩm chưa xác định');
  assert.equal(item.icon, 'item-unknown');
});
