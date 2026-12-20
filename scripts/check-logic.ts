import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createDefaultState } from '../src/defaults.ts';
import { contrastInk, readableInk, relativeLuminance } from '../src/lib/colors.ts';
import { applyLetterPatch, createLetter, fromDateTimeLocal, toDateTimeLocal } from '../src/lib/letters.ts';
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
  statusTone,
} from '../src/lib/logic.ts';
import {
  applyObservationColor,
  applyObservationText,
  defaultObservationColor,
  observationColor,
} from '../src/lib/observations.ts';
import { loadState, sanitizeState, STORAGE_KEY } from '../src/lib/storage.ts';
import type { Child, Observation, StatusRow } from '../src/types.ts';

function squash(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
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

const created = createLetter({
  from: 'Santa Claus',
  subject: 'A cocoa reminder',
  body: 'Pennsy, keep the midnight cocoa warm and the reports honest.',
  signature: 'Santa',
  at: '2026-12-18T21:15:00.000Z',
});
assert.ok(created);
assert.equal(created?.from, 'Santa Claus');
assert.equal(created?.subject, 'A cocoa reminder');
assert.equal(created?.signature, 'Santa');
assert.equal(created?.unread, true);
assert.equal(createLetter({ subject: 'Hi', body: 'Too short' }), null);

const edited = applyLetterPatch(
  created!,
  {
    from: 'Mrs. Claus',
    subject: 'Updated cocoa reminder',
    body: 'Pennsy, Bryant, Powder, and Minty: file the bedtime notes before dawn.',
    signature: 'Mrs. Claus',
    at: '2026-12-19T04:00:00.000Z',
  },
  true,
);
assert.equal(edited.from, 'Mrs. Claus');
assert.equal(edited.subject, 'Updated cocoa reminder');
assert.equal(edited.signature, 'Mrs. Claus');
assert.equal(edited.at, '2026-12-19T04:00:00.000Z');
assert.match(edited.body, /bedtime notes/);

const localStamp = toDateTimeLocal('2026-12-18T21:15:00.000Z');
assert.match(localStamp, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
assert.ok(fromDateTimeLocal(localStamp));
assert.equal(fromDateTimeLocal(''), null);

const defaults = createDefaultState();
assert.equal(defaults.schema, 4);
assert.equal(defaults.statuses[0]?.label, 'Parent Cooperation');
assert.equal(defaults.hotChocolateCups, 4);
assert.equal('coffeeCups' in defaults, false);
assert.equal(JSON.stringify(defaults).toLowerCase().includes('coffee'), false);
assert.equal(
  defaults.statuses.every(
    (row) =>
      !/coffee/i.test(row.label) &&
      !/coffee/i.test(row.value) &&
      row.options.every((option) => !/coffee/i.test(option)),
  ),
  true,
);
assert.equal(defaults.messages.every((message) => message.signature === 'Santa'), true);
assert.equal(
  defaults.children.every((kid) => kid.statusColor.startsWith('#') && kid.detailsColor.startsWith('#')),
  true,
);
assert.equal(
  defaults.children.every((kid) => kid.observations.every((item) => item.color.startsWith('#'))),
  true,
);
assert.equal('sound' in defaults.prefs, false);
assert.equal('volume' in defaults.prefs, false);

const migrated = sanitizeState({
  familyName: 'Frank Family',
  children: [
    {
      id: 'brielle',
      name: 'Brielle',
      age: 11,
      color: '#fb7185',
      standing: 'ON THE NICE LIST',
      observations: [],
      gift: { stage: 'In Production', progress: 80, label: 'In Production', note: '', codename: 'Project Starlight' },
    },
  ],
  messages: [
    {
      id: 'legacy',
      from: 'Santa Claus',
      subject: 'Legacy letter',
      body: 'Keep the magic going on the Jersey Shore tonight.',
      at: '2026-12-18T12:00:00.000Z',
      unread: true,
    },
  ],
  prefs: { snow: true, sound: true, volume: 0.4 },
});
assert.equal(migrated.children[0]?.statusColor, '#86efac');
assert.equal(migrated.children[0]?.detailsColor, '#fb7185');
assert.equal(migrated.messages[0]?.signature, 'Santa');
assert.equal('sound' in migrated.prefs, false);

const recolored = sanitizeState({
  ...defaults,
  children: defaults.children.map((kid) =>
    kid.id === 'dylan' ? { ...kid, statusColor: '#f0c14a', detailsColor: '#67e8f9' } : kid,
  ),
});
assert.equal(recolored.children.find((kid) => kid.id === 'dylan')?.statusColor, '#f0c14a');
assert.equal(recolored.children.find((kid) => kid.id === 'dylan')?.detailsColor, '#67e8f9');

const savedCover = sanitizeState({
  ...defaults,
  familyName: 'Saved Frank Family',
  children: defaults.children.map((kid) =>
    kid.id === 'brielle'
      ? {
          ...kid,
          name: 'Brielle Saved',
          color: '#112233',
          statusColor: '#445566',
          detailsColor: '#778899',
          observations: kid.observations.map((item, index) =>
            index === 0 ? { ...item, text: 'Saved bedroom note stays put.', color: '#aabbcc' } : item,
          ),
        }
      : kid,
  ),
  statuses: defaults.statuses.map((row) =>
    row.id === 'parents' ? { ...row, label: 'Cover Cooperation', value: 'Outstanding' } : row,
  ),
  messages: defaults.messages.map((message, index) =>
    index === 0
      ? { ...message, subject: 'Saved Santa letter', body: 'Keep the saved letter on the workshop desk tonight.' }
      : message,
  ),
});
assert.equal(savedCover.statuses[0]?.id, 'parents');
assert.equal(savedCover.statuses[0]?.label, 'Parent Cooperation');
assert.equal(savedCover.statuses[0]?.value, 'Outstanding');
assert.equal(savedCover.familyName, 'Saved Frank Family');
assert.equal(savedCover.children.find((kid) => kid.id === 'brielle')?.name, 'Brielle Saved');
assert.equal(savedCover.children.find((kid) => kid.id === 'brielle')?.color, '#112233');
assert.equal(savedCover.children.find((kid) => kid.id === 'brielle')?.statusColor, '#445566');
assert.equal(savedCover.children.find((kid) => kid.id === 'brielle')?.detailsColor, '#778899');
assert.equal(savedCover.children.find((kid) => kid.id === 'brielle')?.observations[0]?.text, 'Saved bedroom note stays put.');
assert.equal(savedCover.children.find((kid) => kid.id === 'brielle')?.observations[0]?.color, '#aabbcc');
assert.equal(savedCover.messages[0]?.subject, 'Saved Santa letter');
assert.equal(savedCover.messages[0]?.body, 'Keep the saved letter on the workshop desk tonight.');
assert.equal(savedCover.statuses.find((row) => row.id === 'siblings')?.value, defaults.statuses.find((row) => row.id === 'siblings')?.value);

const stringNotes = sanitizeState({
  children: [
    {
      id: 'brielle',
      name: 'Brielle',
      color: '#fb7185',
      detailsColor: '#fda4af',
      observations: ['Bedroom cleanliness — needs improvement.', 'Helped Dylan find his slipper.'],
    },
  ],
});
assert.equal(stringNotes.children[0]?.observations.length, 2);
assert.equal(stringNotes.children[0]?.observations[0]?.text, 'Bedroom cleanliness — needs improvement.');
assert.equal(stringNotes.children[0]?.observations.every((item) => item.color === '#fda4af'), true);

const sharedDetails = sanitizeState({
  children: [
    {
      id: 'dylan',
      name: 'Dylan',
      color: '#60a5fa',
      detailsColor: '#93c5fd',
      observations: [
        { id: 'obs-dylan-room', text: 'Bedroom cleanliness — needs a little elf encouragement.', tone: 'review', at: '2026-12-18T12:00:00.000Z' },
        { id: 'obs-dylan-joy', text: 'Holiday excitement is at maximum jingle.', tone: 'positive', at: '2026-12-18T08:00:00.000Z', color: '#f0c14a' },
      ],
    },
  ],
});
assert.equal(sharedDetails.children[0]?.observations[0]?.color, '#93c5fd');
assert.equal(sharedDetails.children[0]?.observations[1]?.color, '#f0c14a');

const lineNotes: Observation[] = [
  { id: 'obs-a', text: 'First note', tone: 'positive', at: '2026-12-18T12:00:00.000Z', color: '#86efac' },
  { id: 'obs-b', text: 'Second note', tone: 'review', at: '2026-12-18T11:00:00.000Z', color: '#93c5fd' },
];
assert.equal(defaultObservationColor(), '#86efac');
assert.equal(defaultObservationColor('#fda4af'), '#fda4af');
assert.equal(observationColor({ color: 'nope' }, '#67e8f9'), '#67e8f9');
assert.equal(applyObservationColor(lineNotes, 'obs-b', '#f9a8d4')[1]?.color, '#f9a8d4');
assert.equal(applyObservationColor(lineNotes, 'obs-b', '#f9a8d4')[0]?.color, '#86efac');
assert.equal(applyObservationText(lineNotes, 'obs-a', 'Updated note')[0]?.text, 'Updated note');
assert.equal(applyObservationText(lineNotes, 'obs-a', 'Updated note')[1]?.text, 'Second note');

const independent = sanitizeState({
  children: [
    {
      id: 'brielle',
      name: 'Brielle',
      color: '#fb7185',
      detailsColor: '#fda4af',
      observations: [
        { id: 'obs-a', text: 'First note', tone: 'positive', at: '2026-12-18T12:00:00.000Z', color: '#67e8f9' },
        { id: 'obs-b', text: 'Second note', tone: 'review', at: '2026-12-18T11:00:00.000Z', color: '#f0c14a' },
      ],
    },
  ],
});
assert.equal(independent.children[0]?.observations[0]?.color, '#67e8f9');
assert.equal(independent.children[0]?.observations[1]?.color, '#f0c14a');
const recoloredLines = applyObservationColor(independent.children[0]!.observations, 'obs-a', '#fb7185');
assert.equal(recoloredLines[0]?.color, '#fb7185');
assert.equal(recoloredLines[1]?.color, '#f0c14a');

assert.ok(relativeLuminance('#1e293b') < 0.2);
assert.ok(relativeLuminance(readableInk('#1e293b')) >= 0.42);
assert.equal(contrastInk('#93c5fd'), '#102018');
assert.equal(contrastInk('#1e3a5f'), '#ffffff');

const sourceFiles = [
  'index.html',
  ...walk('src').filter((path) => /\.(ts|tsx|css)$/.test(path)),
];
const dashboardSource = readFileSync('src/views/Dashboard.tsx', 'utf8');
const stylesSource = readFileSync('src/styles.css', 'utf8');
assert.equal(/font-style:\s*italic/.test(stylesSource), false);
assert.match(stylesSource, /\.obs-list li \{[\s\S]*?font-style:\s*normal/);
assert.match(stylesSource, /\.obs-list li\.review \{ font-style: normal; \}/);
assert.match(stylesSource, /\.obs-line input \{ min-width: 0; font-style: normal; \}/);
assert.equal(dashboardSource.includes('<em>'), false);
assert.equal(dashboardSource.includes('<i>'), false);
assert.equal(dashboardSource.includes('LineColorPicker'), true);
assert.equal(dashboardSource.includes('selected detail color'), false);
assert.equal(dashboardSource.includes('Select a detail line'), false);
assert.equal(dashboardSource.includes('selectedLines'), false);
assert.match(dashboardSource, /details\.map\(\(item\) => \{[\s\S]*<LineColorPicker/);
assert.match(dashboardSource, /label=\{`\$\{child\.name\} status color`\}/);
assert.equal(dashboardSource.includes('recentObservations'), false);
assert.equal(dashboardSource.includes('recentObservations(child, 3)'), false);
assert.equal(/slice\(\s*0\s*,\s*3\s*\)/.test(dashboardSource), false);
const logicSource = readFileSync('src/lib/logic.ts', 'utf8');
assert.equal(logicSource.includes('recentObservations'), false);
assert.equal(/slice\(\s*0\s*,\s*3\s*\)/.test(logicSource), false);

const sourceText = sourceFiles.map((path) => readFileSync(path, 'utf8')).join('\n');
for (const banned of [
  'AudioPlayer',
  'speechSynthesis',
  'SpeechSynthesis',
  'AudioContext',
  'playChime',
  'pickSantaVoice',
  'Press play to hear Santa',
  'read it aloud',
  "Santa's volume",
  'voice recording',
  'The mission on this browser',
]) {
  assert.equal(sourceText.includes(banned), false, `found banned text: ${banned}`);
}
assert.equal(sourceFiles.some((path) => path.endsWith('AudioPlayer.tsx') || path.endsWith('speech.ts')), false);

const kidsViewFiles = ['src/App.tsx', 'src/views/Dashboard.tsx', 'src/components/Header.tsx', 'src/components/MessagePane.tsx', 'src/defaults.ts', 'index.html'];
const kidsText = kidsViewFiles.map((path) => readFileSync(path, 'utf8')).join('\n');
for (const banned of ['this browser', 'Letters can be played', 'read it aloud']) {
  assert.equal(kidsText.includes(banned), false, `Kids View still mentions ${banned}`);
}

const userFacingFiles = [
  'index.html',
  'src/defaults.ts',
  ...walk('src/views').filter((path) => /\.(ts|tsx)$/.test(path)),
  ...walk('src/components').filter((path) => /\.(ts|tsx)$/.test(path)),
];
const userFacingText = userFacingFiles.map((path) => readFileSync(path, 'utf8')).join('\n');
assert.equal(/coffee/i.test(userFacingText), false, 'user-facing defaults or views still mention coffee');
assert.match(readFileSync('src/views/Dashboard.tsx', 'utf8'), /hot chocolate/);
assert.match(readFileSync('src/views/Dashboard.tsx', 'utf8'), /Hot Chocolate/);

if (typeof globalThis.localStorage === 'undefined') {
  const memory = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, String(value));
      },
      removeItem: (key: string) => {
        memory.delete(key);
      },
      clear: () => memory.clear(),
      key: (index: number) => [...memory.keys()][index] ?? null,
      get length() {
        return memory.size;
      },
    },
  });
}

const { createElement } = await import('react');
const { renderToStaticMarkup } = await import('react-dom/server');
const { StoreProvider } = await import('../src/store.tsx');
const { Dashboard } = await import('../src/views/Dashboard.tsx');

const parentsHtml = renderToStaticMarkup(createElement(StoreProvider, null, createElement(Dashboard, { parents: true })));
const kidsHtml = renderToStaticMarkup(createElement(StoreProvider, null, createElement(Dashboard, { parents: false })));
const observationInputs = parentsHtml.match(/aria-label="Observation for /g) ?? [];
const lineTriggers = parentsHtml.match(/class="line-color-trigger"/g) ?? [];
assert.equal(observationInputs.length > 0, true);
assert.equal(lineTriggers.length, observationInputs.length);
assert.equal((parentsHtml.match(/status color/g) ?? []).length >= 3, true);
assert.equal(parentsHtml.includes('selected detail color'), false);
assert.equal(kidsHtml.includes('line-color-trigger'), false);
assert.equal(kidsHtml.includes('Color for '), false);
assert.equal(kidsHtml.includes('--obs-accent'), true);
assert.equal(kidsHtml.includes('hot chocolate'), true);
assert.equal(parentsHtml.includes('hot chocolate'), true);
assert.equal(/coffee/i.test(kidsHtml), false);
assert.equal(/coffee/i.test(parentsHtml), false);

const defaultBrielle = defaults.children.find((kid) => kid.id === 'brielle');
assert.ok(defaultBrielle);
assert.equal(defaultBrielle.observations.length > 3, true);
for (const item of defaultBrielle.observations) {
  assert.equal(kidsHtml.includes(item.text), true, `Kids View hid a default Brielle observation: ${item.text}`);
}

const fiveNotes: Observation[] = [
  { id: 'obs-five-1', text: 'Five-note line one: packed the cocoa tray.', tone: 'positive', at: '2026-12-18T16:00:00.000Z', color: '#67e8f9' },
  { id: 'obs-five-2', text: 'Five-note line two: bedroom still needs a look.', tone: 'review', at: '2026-12-18T15:00:00.000Z', color: '#f0c14a' },
  { id: 'obs-five-3', text: 'Five-note line three: shared the last candy cane.', tone: 'positive', at: '2026-12-18T14:00:00.000Z', color: '#f9a8d4' },
  { id: 'obs-five-4', text: 'Five-note line four: hung stockings without being asked.', tone: 'positive', at: '2026-12-18T13:00:00.000Z', color: '#86efac' },
  { id: 'obs-five-5', text: 'Five-note line five: whispered instead of shouting.', tone: 'positive', at: '2026-12-18T12:00:00.000Z', color: '#c4b5fd' },
];
const fiveNoteState = {
  ...defaults,
  children: defaults.children.map((kid) => (kid.id === 'brielle' ? { ...kid, observations: fiveNotes } : kid)),
};
localStorage.setItem('north-pole-ops.v2', JSON.stringify(fiveNoteState));
const fiveKidsHtml = renderToStaticMarkup(createElement(StoreProvider, null, createElement(Dashboard, { parents: false })));
const fiveParentsHtml = renderToStaticMarkup(createElement(StoreProvider, null, createElement(Dashboard, { parents: true })));
assert.equal((fiveKidsHtml.match(/Five-note line /g) ?? []).length, 5);
assert.equal((fiveParentsHtml.match(/aria-label="Observation for Brielle"/g) ?? []).length, 5);
let previousIndex = -1;
for (const item of fiveNotes) {
  const index = fiveKidsHtml.indexOf(item.text);
  assert.equal(index > previousIndex, true, `Kids View missed or reordered ${item.text}`);
  previousIndex = index;
  assert.equal(fiveKidsHtml.includes(`--obs-accent:${item.color}`) || fiveKidsHtml.includes(`--obs-accent: ${item.color}`), true);
}
assert.equal(fiveKidsHtml.includes('Marvel trivia at breakfast'), false);

const savedCoffeeMission = {
  ...defaults,
  familyName: 'Saved Hot Chocolate Family',
  hotChocolateCups: undefined,
  coffeeCups: 7,
  children: defaults.children.map((kid) =>
    kid.id === 'juliette'
      ? {
          ...kid,
          name: 'Juliette Saved',
          color: '#224466',
          statusColor: '#335577',
          detailsColor: '#446688',
          observations: kid.observations.map((item, index) =>
            index === 0 ? { ...item, text: 'Saved Juliette note stays put.', color: '#557799' } : item,
          ),
        }
      : kid,
  ),
  statuses: defaults.statuses.map((row) =>
    row.id === 'spirit'
      ? {
          ...row,
          label: 'Coffee Levels',
          value: 'Coffee',
          options: ['Coffee', 'coffee', 'COFFEE', 'Coffee Levels', 'Warming Up'],
        }
      : row,
  ),
  messages: defaults.messages.map((message, index) =>
    index === 0
      ? { ...message, subject: 'Saved Santa cocoa letter', body: 'Keep the saved Santa letter on the workshop desk tonight.' }
      : message,
  ),
};
const migratedCoffee = sanitizeState(savedCoffeeMission);
assert.equal(migratedCoffee.hotChocolateCups, 7);
assert.equal('coffeeCups' in migratedCoffee, false);
assert.equal(migratedCoffee.familyName, 'Saved Hot Chocolate Family');
assert.equal(migratedCoffee.children.find((kid) => kid.id === 'juliette')?.name, 'Juliette Saved');
assert.equal(migratedCoffee.children.find((kid) => kid.id === 'juliette')?.color, '#224466');
assert.equal(migratedCoffee.children.find((kid) => kid.id === 'juliette')?.statusColor, '#335577');
assert.equal(migratedCoffee.children.find((kid) => kid.id === 'juliette')?.detailsColor, '#446688');
assert.equal(migratedCoffee.children.find((kid) => kid.id === 'juliette')?.observations[0]?.text, 'Saved Juliette note stays put.');
assert.equal(migratedCoffee.children.find((kid) => kid.id === 'juliette')?.observations[0]?.color, '#557799');
assert.equal(migratedCoffee.messages[0]?.subject, 'Saved Santa cocoa letter');
assert.equal(migratedCoffee.messages[0]?.body, 'Keep the saved Santa letter on the workshop desk tonight.');
assert.equal(migratedCoffee.statuses.find((row) => row.id === 'spirit')?.value, 'Hot Chocolate');
assert.deepEqual(migratedCoffee.statuses.find((row) => row.id === 'spirit')?.options, [
  'Hot Chocolate',
  'hot chocolate',
  'HOT CHOCOLATE',
  'Hot Chocolate Levels',
  'Warming Up',
]);
assert.equal(migratedCoffee.statuses.find((row) => row.id === 'parents')?.value, defaults.statuses.find((row) => row.id === 'parents')?.value);
assert.equal(/coffee/i.test(JSON.stringify(migratedCoffee.statuses)), false);

localStorage.setItem(STORAGE_KEY, JSON.stringify(savedCoffeeMission));
const loadedCoffee = loadState();
assert.equal(loadedCoffee.hotChocolateCups, 7);
assert.equal(loadedCoffee.familyName, 'Saved Hot Chocolate Family');
assert.equal(loadedCoffee.children.find((kid) => kid.id === 'juliette')?.name, 'Juliette Saved');
assert.equal(loadedCoffee.messages[0]?.subject, 'Saved Santa cocoa letter');
assert.equal(loadedCoffee.statuses.find((row) => row.id === 'spirit')?.value, 'Hot Chocolate');
assert.equal(loadedCoffee.statuses.find((row) => row.id === 'spirit')?.options.includes('Hot Chocolate Levels'), true);
const migratedKidsHtml = renderToStaticMarkup(createElement(StoreProvider, null, createElement(Dashboard, { parents: false })));
assert.equal(migratedKidsHtml.includes('hot chocolate'), true);
assert.equal(migratedKidsHtml.includes('7 cups'), true);
assert.equal(migratedKidsHtml.includes('Juliette Saved'), true);
assert.equal(migratedKidsHtml.includes('Hot Chocolate'), true);
assert.equal(/coffee/i.test(migratedKidsHtml), false);

console.log('logic checks passed');
