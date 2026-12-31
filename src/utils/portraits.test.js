import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assignedPortrait, longHair } from './portraits.js';

const names = Array.from({ length: 600 }, (_, i) => `Debater ${i}`);
const counts = (g) => {
  const seen = {};
  for (const name of names) seen[assignedPortrait(name, g)] = (seen[assignedPortrait(name, g)] ?? 0) + 1;
  return seen;
};

test('the API code picks the row, and people spread across all of it', () => {
  for (const [g, row] of [['M', ['0', '1', '2']], ['F', ['3', '4', '5']]]) {
    const seen = counts(g);
    assert.deepEqual(Object.keys(seen), row);
    for (const n of Object.values(seen)) assert.ok(n > 140, `${g}: ${JSON.stringify(seen)}`);
  }
});

test('no code can get any of the six portraits', () => {
  for (const g of [null, undefined]) { // undefined: an API without the field yet
    const seen = counts(g);
    assert.equal(Object.keys(seen).length, 6);
    for (const n of Object.values(seen)) assert.ok(n > 60, JSON.stringify(seen));
  }
});

test('the same person always gets the same portrait', () => {
  for (const name of names) assert.equal(assignedPortrait(name, 'F'), assignedPortrait(name, 'F'));
  assert.equal(assignedPortrait('Kavindu Perera', 'M'), 0); // changing this reshuffles everyone
});

test('partner slide hair follows the code, for either person', () => {
  for (const partner of [true, false]) {
    assert.equal(longHair('F', partner), true);
    assert.equal(longHair('M', partner), false);
  }
});

test('partner slide keeps its two different drawings when there is no code', () => {
  assert.equal(longHair(undefined, false), false);
  assert.equal(longHair(undefined, true), true);
});
