import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOODLINES, RACES } from '../src/lib/ancestry.js';
import { ROOT_NAMES } from '../src/lib/characters.js';
import { BLOODLINE_CONTENT, ELEMENT_CONTENT, RACE_CONTENT, ROOT_CONTENT, TALENT_CONTENT } from '../src/lib/cultivation-content.js';

test('dữ liệu mẫu giữ nguyên ID và tên hiện có trong game', () => {
  for (const [id, value] of Object.entries(RACES)) assert.equal(RACE_CONTENT[id]?.name, value.name);
  for (const [id, value] of Object.entries(BLOODLINES)) {
    assert.equal(BLOODLINE_CONTENT[id]?.name, value.name);
    assert.equal(BLOODLINE_CONTENT[id]?.race, value.race);
  }
  for (const [id, name] of Object.entries(ROOT_NAMES)) assert.equal(ROOT_CONTENT[id]?.name, name);
});

test('dữ liệu mẫu có tham chiếu thiên phú và số hệ ngũ hành hợp lệ', () => {
  assert.equal(Object.keys(ELEMENT_CONTENT).length, 5);
  for (const [id, race] of Object.entries(RACE_CONTENT)) assert.equal(TALENT_CONTENT[race.talentId]?.race, id);
  for (const root of Object.values(ROOT_CONTENT)) {
    assert.ok(root.elementCount === null || Number.isInteger(root.elementCount) && root.elementCount >= 1 && root.elementCount <= 5);
  }
});
