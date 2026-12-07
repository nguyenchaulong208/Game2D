import test from 'node:test';
import assert from 'node:assert/strict';
import { breakthrough, completeCaveMeditation, createCharacter, getCaveMeditationReward, getCultivationThreshold } from '../src/lib/characters.js';

const character = () => createCharacter({ name: 'Kiểm thử', appearance: 'female' });

test('nhân vật mới cần đủ tu vi mới đột phá', () => {
  const player = character();
  assert.equal(getCultivationThreshold(player), 100);
  assert.equal(breakthrough({ ...player, cultivation: 99 }), null);
  const next = breakthrough({ ...player, cultivation: 100 });
  assert.equal(next.levelIndex, 2);
  assert.equal(next.cultivation, 0);
  assert.equal(player.levelIndex, 1);
});

test('tu vi dư được giữ lại khi đột phá', () => {
  const next = breakthrough({ ...character(), cultivation: 150 });
  assert.equal(next.levelIndex, 2);
  assert.equal(next.cultivation, 50);
});

test('đột phá qua đại cảnh và giới hạn cuối', () => {
  const next = breakthrough({ ...character(), levelIndex: 9, cultivation: 8000 });
  assert.equal(next.realmCode, 'truc_co');
  assert.equal(next.levelIndex, 1);
  const max = { ...character(), realmCode: 'kim_dan', levelIndex: 4, cultivation: 999999 };
  assert.equal(getCultivationThreshold(max), undefined);
  assert.equal(breakthrough(max), null);
});

test('bế quan hoàn tất cộng thưởng, giữ vật phẩm cũ và kết thúc hoạt động', () => {
  const player = { ...character(), cultivation: 25, inventory: { linh_thao: 2, other: 3 }, mapActivity: { locationId: 'cave', remaining: 1 } };
  const next = completeCaveMeditation(player);
  assert.equal(next.cultivation, 125);
  assert.deepEqual(next.inventory, { linh_thao: 3, other: 3 });
  assert.equal(next.mapActivity, null);
  assert.equal(player.inventory.linh_thao, 2);
  assert.match(next.mapJournal, /100 tu vi/);
});

test('thưởng bế quan theo linh căn được chốt khi bắt đầu lượt', () => {
  const player = { ...character(), rootCode: 'thien_linh_can' };
  assert.equal(getCaveMeditationReward(player), 110);
  assert.equal(getCaveMeditationReward({ rootCode: 'ngu_linh_can' }), 90);
  assert.equal(getCaveMeditationReward({ rootCode: 'khong_ro' }), 100);
  assert.equal(getCaveMeditationReward(player, { thanhTamQuyetEquipped: true }), 116);
  assert.equal(getCaveMeditationReward({ rootCode: 'tam_linh_can' }, { thanhTamQuyetEquipped: true }), 105);
  const activity = { locationId: 'cave', remaining: 1, cultivationReward: 110 };
  const next = completeCaveMeditation({ ...player, rootCode: 'tam_linh_can', cultivation: 0 }, activity);
  assert.equal(next.cultivation, 110);
  assert.match(next.mapJournal, /\+110 tu vi/);
});

test('lượt cũ và phần thưởng không hợp lệ không đổi mức thử cũ', () => {
  const player = { ...character(), rootCode: 'thien_linh_can', cultivation: 0 };
  assert.equal(completeCaveMeditation(player, { remaining: 1 }).cultivation, 100);
  assert.equal(completeCaveMeditation(player, { cultivationReward: -1 }).cultivation, 100);
});
