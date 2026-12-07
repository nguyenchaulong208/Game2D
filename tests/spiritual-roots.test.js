import test from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter } from '../src/lib/characters.js';
import { resolveRootElements, rootElementsLabel, validRootElements } from '../src/lib/spiritual-roots.js';

test('linh căn cần đúng số hệ hợp lệ, không trùng lặp', () => {
  assert.equal(validRootElements('song_linh_can', ['kim', 'thuy']), true);
  assert.equal(validRootElements('song_linh_can', ['kim', 'kim']), false);
  assert.equal(validRootElements('song_linh_can', ['kim']), false);
  assert.equal(validRootElements('song_linh_can', ['kim', 'loi']), false);
  assert.equal(validRootElements('bien_di', []), true);
  assert.equal(validRootElements('bien_di', ['kim']), false);
});

test('hiển thị hệ từ bản ghi cũ hợp lệ, không thay thế dữ liệu save', () => {
  const old = { rootCode: 'song_linh_can' };
  const legacy = { root_code: 'song_linh_can', elements: ['kim', 'thuy'] };
  assert.deepEqual(resolveRootElements(old, legacy), ['kim', 'thuy']);
  assert.equal(resolveRootElements(old, { ...legacy, root_code: 'tam_linh_can' }), null);
  assert.equal(resolveRootElements(old, { ...legacy, elements: ['kim', 'kim'] }), null);
  assert.equal(resolveRootElements({ ...old, rootElements: ['kim'] }, legacy), null);
  assert.deepEqual(resolveRootElements({ ...old, rootElements: ['hoa', 'moc'] }, legacy), ['hoa', 'moc']);
});

test('nhân vật mới lưu hệ đã chọn; dữ liệu cũ không bị gán hệ', () => {
  const elements = ['kim', 'moc', 'thuy'];
  const character = createCharacter({ name: 'Mẫu', rootCode: 'tam_linh_can', rootElements: elements });
  elements.pop();
  assert.equal(rootElementsLabel(character), 'Kim · Mộc · Thủy');
  assert.equal(rootElementsLabel({ rootCode: 'tam_linh_can' }), 'Chưa xác định');
  assert.equal(rootElementsLabel({ rootCode: 'tam_linh_can', rootElements: ['kim'] }), 'Chưa xác định');
  assert.throws(() => createCharacter({ rootCode: 'tam_linh_can', rootElements: ['kim'] }));
});
