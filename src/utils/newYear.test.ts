import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNewYearYearLabel,
  isNewYearMidnightWindow,
  shouldShowNewYearFromUrl,
} from './newYear.ts';

test('isNewYearMidnightWindow triggers only during local midnight hour on Jan 1', () => {
  assert.equal(isNewYearMidnightWindow(new Date(2027, 0, 1, 0, 0, 0)), true);
  assert.equal(isNewYearMidnightWindow(new Date(2027, 0, 1, 0, 59, 59)), true);
  assert.equal(isNewYearMidnightWindow(new Date(2026, 11, 31, 23, 59, 59)), false);
  assert.equal(isNewYearMidnightWindow(new Date(2027, 0, 1, 1, 0, 0)), false);
  assert.equal(isNewYearMidnightWindow(new Date(2027, 5, 1, 0, 0, 0)), false);
});

test('getNewYearYearLabel returns upcoming year in December and current year on Jan 1', () => {
  assert.equal(getNewYearYearLabel(new Date(2026, 11, 31, 12, 0, 0)), 2027);
  assert.equal(getNewYearYearLabel(new Date(2027, 0, 1, 0, 15, 0)), 2027);
});

test('shouldShowNewYearFromUrl supports ?newyear=1 preview parameter', () => {
  assert.equal(shouldShowNewYearFromUrl('?newyear=1'), true);
  assert.equal(shouldShowNewYearFromUrl('?foo=bar&newyear=1'), true);
  assert.equal(shouldShowNewYearFromUrl('?newyear=0'), false);
  assert.equal(shouldShowNewYearFromUrl(''), false);
});
