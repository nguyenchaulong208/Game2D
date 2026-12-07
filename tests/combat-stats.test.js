import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCombatStats, ELEMENTS } from '../src/lib/combat-stats.js';

test('chỉ số nền thử nghiệm của nhân vật mới', () => {
  assert.deepEqual(calculateCombatStats({ realmCode: 'luyen_khi', levelIndex: 1 }), {
    maxHealth: 100, maxMana: 50, attackBase: 10, attackBonus: 0, attack: 10,
    defense: 5, speed: 10, perception: 10, criticalChance: 5,
  });
});

test('cảnh giới tăng chỉ số liên tục và kiếm chỉ cộng công kích', () => {
  const player = { realmCode: 'truc_co', levelIndex: 1 };
  const base = calculateCombatStats(player);
  const equipped = calculateCombatStats(player, { trialSwordEquipped: true });
  assert.equal(base.attack, 37);
  assert.equal(equipped.attack, 49);
  assert.equal(equipped.maxHealth, base.maxHealth);
  assert.ok(base.maxHealth > calculateCombatStats({ realmCode: 'luyen_khi', levelIndex: 9 }).maxHealth);
});

test('giới hạn bậc và không suy đoán ngũ hành', () => {
  assert.deepEqual(calculateCombatStats({ realmCode: 'luyen_khi', levelIndex: 99 }), calculateCombatStats({ realmCode: 'luyen_khi', levelIndex: 9 }));
  assert.deepEqual(ELEMENTS, ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ']);
});
