import assert from 'node:assert/strict';
import { test } from 'node:test';
import { longHair, startingPortrait } from './portraits.js';

test('cards open on a portrait matching the API code', () => {
  assert.equal(startingPortrait('M'), 0);
  assert.equal(startingPortrait('F'), 3);
});

test('no code falls back to the first portrait', () => {
  assert.equal(startingPortrait(null), 0);
  assert.equal(startingPortrait(undefined), 0); // an API without the field yet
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
