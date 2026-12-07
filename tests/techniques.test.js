import test from 'node:test';
import assert from 'node:assert/strict';
import { TECHNIQUES, TECHNIQUE_TYPES, trialTechniqueInventoryEntry } from '../src/lib/techniques.js';

test('công pháp mẫu có ID ổn định, nhóm hợp lệ và mô tả', () => {
  for (const [id, technique] of Object.entries(TECHNIQUES)) {
    assert.equal(technique.id, id);
    assert.ok(Object.hasOwn(TECHNIQUE_TYPES, technique.type));
    assert.ok(technique.name && technique.description && technique.preview);
    assert.equal(technique.element, null);
  }
});

test('danh mục có chủ tu, chiến kỹ và thân pháp mẫu', () => {
  for (const type of ['cultivation', 'combat', 'movement']) {
    assert.ok(Object.values(TECHNIQUES).some(technique => technique.type === type));
  }
});

test('túi đồ phân biệt ngọc giản và công pháp đã học', () => {
  assert.equal(trialTechniqueInventoryEntry(null), null);
  assert.equal(trialTechniqueInventoryEntry({ claimed: true, learned: false }).type, 'Bí tịch');
  const learned = trialTechniqueInventoryEntry({ claimed: true, learned: true, equipped: false });
  assert.equal(learned.type, 'Công pháp');
  assert.equal(learned.name, 'Thanh Tâm Quyết');
  assert.match(learned.description, /Chưa lắp/);
  assert.match(trialTechniqueInventoryEntry({ claimed: true, learned: true, equipped: true }).description, /Đang lắp/);
});
