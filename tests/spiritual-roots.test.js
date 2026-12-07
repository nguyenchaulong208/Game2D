import test from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter } from '../src/lib/characters.js';
import { rootElementsLabel, validRootElements } from '../src/lib/spiritual-roots.js';

test('linh căn cần đúng số hệ hợp lệ, không trùng lặp', () => {
  assert.equal(validRootElements('song_linh_can', ['kim', 'thuy']), true);
  assert.equal(validRootElements('song_linh_can', ['kim', 'kim']), false);
  assert.equal(validRootElements('song_linh_can', ['kim']), false);
  assert.equal(validRootElements('song_linh_can', ['kim', 'loi']), false);
  assert.equal(validRootElements('bien_di', []), true);
  assert.equal(validRootElements('bien_di', ['kim']), false);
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
