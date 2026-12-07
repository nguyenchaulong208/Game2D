import test from 'node:test';
import assert from 'node:assert/strict';
import { getTrialAttackBonus, grantTrialSword, setTrialSwordEquipped } from '../src/lib/equipment.js';

test('kiếm thử được cấp một lần và giữ dữ liệu cũ', () => {
  const player = { inventory: { linh_thao: 3 }, trialRewards: { other: true } };
  const next = grantTrialSword(player);
  assert.deepEqual(next.inventory, { linh_thao: 3, thanh_truc_kiem: 1 });
  assert.deepEqual(next.trialRewards, { other: true, thanh_truc_kiem: true });
  assert.equal(grantTrialSword(next), null);
  assert.deepEqual(player.inventory, { linh_thao: 3 });
});

test('chỉ trang bị kiếm đang sở hữu và cộng 12 công kích', () => {
  assert.equal(setTrialSwordEquipped({}, true), null);
  const player = grantTrialSword({});
  const equipped = setTrialSwordEquipped(player, true);
  assert.equal(getTrialAttackBonus(equipped), 12);
  assert.equal(getTrialAttackBonus({ equipment: equipped.equipment }), 0);
  const removed = setTrialSwordEquipped(equipped, false);
  assert.equal(getTrialAttackBonus(removed), 0);
  assert.equal(removed.inventory.thanh_truc_kiem, 1);
  assert.equal(player.equipment, undefined);
});

test('không ghi đè vũ khí khác hoặc xóa ô không liên quan', () => {
  const player = { inventory: { thanh_truc_kiem: 1 }, equipment: { mainHand: 'kiem_khac', armor: 'ao_cu' } };
  assert.equal(setTrialSwordEquipped(player, true), null);
  assert.equal(setTrialSwordEquipped(player, false), null);
  assert.equal(setTrialSwordEquipped(player, 'true'), null);
});

test('không cấp kiếm khi số lượng hiện tại không hợp lệ', () => {
  for (const quantity of [-1, 1.5, '1', Number.MAX_SAFE_INTEGER]) {
    assert.equal(grantTrialSword({ inventory: { thanh_truc_kiem: quantity } }), null);
  }
});
