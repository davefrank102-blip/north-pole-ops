import assert from 'node:assert/strict';
import type { Child, StatusRow } from '../src/types.ts';
import {
  autoAssignment,
  countdownLabel,
  cycleValue,
  daysUntilChristmas,
  formatLongDate,
  formatNum,
  fromDateInput,
  nameList,
  teamAddress,
  niceListStanding,
  nudgeTraits,
  overallScore,
  paySummary,
  splitSentences,
  statusTone,
} from '../src/lib/logic.ts';

function squash(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

const december = new Date(2026, 11, 18, 15, 0, 0);
assert.equal(daysUntilChristmas(december), 7);
assert.equal(daysUntilChristmas(new Date(2026, 11, 25, 23, 30)), 0);
assert.equal(daysUntilChristmas(new Date(2026, 11, 26, 0, 5)), 364);
assert.equal(countdownLabel(7), '7 DAYS UNTIL CHRISTMAS!');
assert.equal(countdownLabel(1), '1 DAY UNTIL CHRISTMAS!');
assert.equal(countdownLabel(0), 'MERRY CHRISTMAS!');
assert.equal(squash(formatLongDate(december)), 'Friday, December 18, 2026');
assert.equal(squash(autoAssignment(december)), 'December 2026');

assert.equal(nameList(['Brielle', 'Juliette', 'Dylan']), 'Brielle, Juliette & Dylan');
assert.equal(
  teamAddress('Pennsy', [{ name: 'Bryant' }, { name: 'Powder' }, { name: 'Minty' }]),
  'Pennsy & the Elf Pets Team (Bryant, Powder & Minty)',
);
assert.equal(nameList(['Brielle']), 'Brielle');
assert.equal(splitSentences('Hello there. How are you? Great!').length, 3);
assert.equal(statusTone('Requires Further Review'), 'warn');
assert.equal(statusTone('ACTIVE'), 'good');
assert.equal(niceListStanding(96).label, 'ON THE NICE LIST');
assert.equal(formatNum(85.5), '85.5');
assert.equal(formatNum(28), '28');

const row: StatusRow = {
  id: 'bedrooms',
  label: 'Bedroom Cleanliness',
  value: 'Requires Further Review',
  options: ['Requires Further Review', 'Sparkling'],
};
assert.equal(cycleValue(row), 'Sparkling');

const traits = nudgeTraits({ kindness: 90, helpfulness: 90, bedtime: 90, cleanliness: 90, spirit: 90 }, 1);
assert.equal(traits.kindness, 91);
const child = { traits } as Child;
assert.equal(overallScore(child), 91);

const pay = paySummary([{ id: 's', at: december.toISOString(), hours: 9, cups: 1, note: '' }], 3);
assert.equal(pay.hours, 9);
assert.equal(pay.regular, 8);
assert.equal(pay.overtime, 1);
assert.equal(pay.canes, 28.5);

const noon = fromDateInput('2026-12-18');
assert.ok(noon);
const parsed = new Date(noon as string);
assert.equal(parsed.getFullYear(), 2026);
assert.equal(parsed.getMonth(), 11);
assert.equal(parsed.getDate(), 18);
assert.equal(fromDateInput('2026-02-31'), null);

console.log('logic checks passed');
