import { createDefaultState } from '../defaults';
import { ELF_PET_KINDS, type AppState, type Child, type ElfPet, type ElfPetKind, type GiftStage, type Note, type NoteKind, type Observation, type SantaMessage, type Shift, type StatusRow, type Tone, type Traits } from '../types';
import { normalizeHex } from './colors';
import { GIFT_STAGES, clamp, niceListStanding, uid } from './logic';
import { defaultObservationColor } from './observations';

export const STORAGE_KEY = 'north-pole-ops.v2';
const MAX_IMPORT_BYTES = 500_000;

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // A full disk or private mode should not take the dashboard down.
  }
}

export function downloadState(state: AppState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = state.familyName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mission';
  link.href = url;
  link.download = `north-pole-${slug}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function readMissionFile(file: File): Promise<AppState> {
  if (file.size > MAX_IMPORT_BYTES) return Promise.reject(new Error('That file is too large for a mission backup.'));
  return file.text().then((text) => {
    if (text.length > MAX_IMPORT_BYTES) throw new Error('That file is too large for a mission backup.');
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray((parsed as { children?: unknown }).children)) {
      throw new Error('That file is not a mission backup.');
    }
    const next = sanitizeState(parsed);
    if (next.children.length === 0) throw new Error('A mission backup needs at least one child.');
    return next;
  });
}

export function sanitizeState(input: unknown): AppState {
  const base = createDefaultState();
  if (!input || typeof input !== 'object') return base;
  const raw = input as Record<string, unknown>;
  const prefs = raw.prefs && typeof raw.prefs === 'object' ? (raw.prefs as Record<string, unknown>) : {};
  return {
    schema: 4,
    familyName: text(raw.familyName, base.familyName, 60),
    location: text(raw.location, base.location, 80),
    scoutElf: scoutName(raw, base.scoutElf),
    pets: Array.isArray(raw.pets) ? list(raw.pets, sanitizePet).slice(0, 8) : base.pets,
    treatsDispensed: clamp(Math.round(number(raw.treatsDispensed, base.treatsDispensed)), 0, 999),
    assignmentLabel: optionalText(raw.assignmentLabel, 40),
    missionStatus: text(raw.missionStatus, base.missionStatus, 40),
    nextReport: text(raw.nextReport, base.nextReport, 60),
    children: list(raw.children, sanitizeChild).slice(0, 12),
    statuses: sanitizeStatuses(raw.statuses, base.statuses),
    messages: list(raw.messages, sanitizeMessage).slice(0, 40),
    notes: list(raw.notes, sanitizeNote).slice(0, 80),
    shifts: list(raw.shifts, sanitizeShift).slice(0, 120),
    hotChocolateCups: clamp(
      Math.round(number(raw.hotChocolateCups ?? raw.coffeeCups, base.hotChocolateCups)),
      0,
      999,
    ),
    caneRate: clamp(Math.round(number(raw.caneRate, base.caneRate)), 1, 12),
    vacation: sanitizeVacation(raw.vacation),
    prefs: {
      snow: boolean(prefs.snow, base.prefs.snow),
    },
  };
}

function scoutName(raw: Record<string, unknown>, fallback: string): string {
  const direct = typeof raw.scoutElf === 'string' ? raw.scoutElf.trim() : '';
  if (direct) return direct.slice(0, 40);
  const legacy = typeof raw.elfNames === 'string' ? raw.elfNames.trim() : '';
  if (legacy && !/jingle|sparkle/i.test(legacy)) return legacy.slice(0, 40);
  return fallback;
}

function sanitizePet(input: unknown): ElfPet | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  const name = text(raw.name, '', 40);
  if (!name) return null;
  const kind = ELF_PET_KINDS.includes(raw.kind as ElfPetKind) ? (raw.kind as ElfPetKind) : 'dog';
  return {
    id: text(raw.id, uid('pet'), 80),
    name,
    kind,
    species: text(raw.species, 'Elf Pet', 40),
    detail: optionalText(raw.detail, 40),
    role: text(raw.role, 'Extra Watch', 48),
    meter: clamp(Math.round(number(raw.meter, 80)), 0, 100),
  };
}

function sanitizeChild(input: unknown): Child | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  const name = text(raw.name, '', 40);
  if (!name) return null;
  const traitsRaw = raw.traits && typeof raw.traits === 'object' ? (raw.traits as Record<string, unknown>) : {};
  const trait = (key: keyof Traits, fallback: number) => clamp(Math.round(number(traitsRaw[key], fallback)), 0, 100);
  const giftRaw = raw.gift && typeof raw.gift === 'object' ? (raw.gift as Record<string, unknown>) : {};
  const stage = GIFT_STAGES.includes(giftRaw.stage as GiftStage) ? (giftRaw.stage as GiftStage) : 'In Production';
  const traits = {
    kindness: trait('kindness', 95),
    helpfulness: trait('helpfulness', 95),
    bedtime: trait('bedtime', 90),
    cleanliness: trait('cleanliness', 88),
    spirit: trait('spirit', 98),
  };
  const derived = clamp(
    Math.round((traits.kindness + traits.helpfulness + traits.bedtime + traits.cleanliness + traits.spirit) / 5),
    0,
    100,
  );
  const score = clamp(Math.round(number(raw.score, derived)), 0, 100);
  const detailsColor = color(raw.detailsColor, color(raw.color, defaultObservationColor()));
  return {
    id: text(raw.id, uid('kid'), 80),
    name,
    age: clamp(Math.round(number(raw.age, 6)), 0, 25),
    color: color(raw.color, '#fb7185'),
    statusColor: color(raw.statusColor, '#86efac'),
    detailsColor,
    role: optionalText(raw.role, 48),
    interests: optionalText(raw.interests, 80),
    traits,
    score,
    standing: text(raw.standing, niceListStanding(score).label, 48),
    observations: sanitizeObservations(raw.observations, detailsColor),
    gift: {
      codename: text(giftRaw.codename, 'Workshop Surprise', 48),
      stage,
      progress: clamp(Math.round(number(giftRaw.progress, 40)), 0, 100),
      label: text(giftRaw.label, stage, 40),
      note: optionalText(giftRaw.note, 200),
    },
  };
}

function sanitizeObservations(input: unknown, fallbackColor: string): Observation[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((item) => sanitizeObservation(item, fallbackColor))
    .filter((item): item is Observation => item !== null)
    .slice(0, 40);
}

function sanitizeObservation(input: unknown, fallbackColor: string): Observation | null {
  const fallback = defaultObservationColor(fallbackColor);
  if (typeof input === 'string') {
    const body = text(input, '', 280);
    if (!body) return null;
    return { id: uid('obs'), text: body, tone: 'positive', at: new Date().toISOString(), color: fallback };
  }
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  const body = text(raw.text, '', 280);
  if (!body) return null;
  const tone: Tone = raw.tone === 'review' ? 'review' : 'positive';
  return {
    id: text(raw.id, uid('obs'), 80),
    text: body,
    tone,
    at: iso(raw.at),
    color: color(raw.color, fallback),
  };
}

function sanitizeMessage(input: unknown): SantaMessage | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  const subject = text(raw.subject, '', 80);
  const body = text(raw.body, '', 4000);
  if (!subject || !body) return null;
  return {
    id: text(raw.id, uid('msg'), 80),
    from: text(raw.from, 'Santa Claus', 40),
    subject,
    body,
    signature: text(raw.signature, 'Santa', 40),
    at: iso(raw.at),
    unread: raw.unread === true,
  };
}

function sanitizeNote(input: unknown): Note | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  const title = text(raw.title, '', 80);
  const body = text(raw.body, '', 1000);
  if (!title || !body) return null;
  const kind: NoteKind = raw.kind === 'field' ? 'field' : 'hiding';
  return { id: text(raw.id, uid('note'), 80), title, body, kind, at: iso(raw.at) };
}

function sanitizeShift(input: unknown): Shift | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  const hours = clamp(number(raw.hours, 0), 0, 24);
  const cups = clamp(Math.round(number(raw.cups, 0)), 0, 30);
  if (hours <= 0 && cups <= 0) return null;
  return {
    id: text(raw.id, uid('shift'), 80),
    at: iso(raw.at),
    hours: Math.round(hours * 10) / 10,
    cups,
    note: optionalText(raw.note, 180),
  };
}

function sanitizeStatuses(input: unknown, base: StatusRow[]): StatusRow[] {
  if (!Array.isArray(input)) return base;
  return base.map((row) => {
    const found = input.find((item) => item && typeof item === 'object' && (item as { id?: unknown }).id === row.id) as
      | Record<string, unknown>
      | undefined;
    if (!found) return row;
    const value = rewriteCoffeeCopy(text(found.value, row.value, 60)).slice(0, 60);
    const options = Array.isArray(found.options)
      ? found.options
          .filter((option): option is string => typeof option === 'string')
          .map((option) => rewriteCoffeeCopy(option.trim()).slice(0, 60))
          .filter(Boolean)
          .slice(0, 8)
      : row.options;
    const withValue = options.includes(value) ? options : [...options, value].slice(0, 8);
    return {
      ...row,
      label: rewriteCoffeeCopy(migratedStatusLabel(row, found.label)),
      value,
      options: withValue.length > 0 ? withValue : row.options,
    };
  });
}

function migratedStatusLabel(row: StatusRow, saved: unknown): string {
  const label = typeof saved === 'string' ? saved.trim() : '';
  if (row.id === 'parents' && label === 'Cover Cooperation') return row.label;
  return row.label;
}

function rewriteCoffeeCopy(value: string): string {
  return value.replace(/coffee/gi, (match) => {
    if (match === match.toUpperCase()) return 'HOT CHOCOLATE';
    if (match[0] === match[0]?.toUpperCase()) return 'Hot Chocolate';
    return 'hot chocolate';
  });
}

function sanitizeVacation(value: unknown): AppState['vacation'] {
  if (typeof value === 'string' && value.toUpperCase().includes('STILL DENIED')) return 'STILL DENIED — Santa';
  return 'Denied';
}

function text(value: unknown, fallback: string, max: number): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim().slice(0, max);
  return trimmed || fallback;
}

function optionalText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

function number(value: unknown, fallback: number): number {
  const parsed = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : fallback;
}

function boolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function iso(value: unknown): string {
  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) return new Date(value).toISOString();
  return new Date().toISOString();
}

function color(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  return normalizeHex(value, fallback);
}

function list<T>(value: unknown, map: (item: unknown) => T | null): T[] {
  if (!Array.isArray(value)) return [];
  return value.map(map).filter((item): item is T => item !== null);
}
