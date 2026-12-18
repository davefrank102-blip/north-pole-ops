import type { Child, GiftStage, Observation, Shift, StatusRow, Traits } from '../types';

export const GIFT_STAGES: readonly GiftStage[] = [
  'Designing',
  'In Production',
  'Quality Check',
  'Gift Wrapping',
  'Sleigh Loaded',
];

export const TRAITS: { key: keyof Traits; label: string }[] = [
  { key: 'kindness', label: 'Kindness' },
  { key: 'helpfulness', label: 'Helpfulness' },
  { key: 'bedtime', label: 'Bedtime' },
  { key: 'cleanliness', label: 'Room cleanliness' },
  { key: 'spirit', label: 'Christmas spirit' },
];

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function christmasDay(now: Date): Date {
  const today = startOfDay(now);
  const thisYear = new Date(now.getFullYear(), 11, 25);
  if (today.getTime() > thisYear.getTime()) return new Date(now.getFullYear() + 1, 11, 25);
  return thisYear;
}

export function daysUntilChristmas(now: Date): number {
  const diff = christmasDay(now).getTime() - startOfDay(now).getTime();
  return Math.round(diff / 86_400_000);
}

export function countdownLabel(days: number): string {
  if (days <= 0) return 'MERRY CHRISTMAS!';
  if (days === 1) return '1 DAY UNTIL CHRISTMAS!';
  return `${days} DAYS UNTIL CHRISTMAS!`;
}

export function formatLongDate(now: Date): string {
  return now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatStamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function dayLabel(iso: string, now: Date): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Undated';
  const diff = Math.round((startOfDay(now).getTime() - startOfDay(date).getTime()) / 86_400_000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export function autoAssignment(now: Date): string {
  return now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function toDateInput(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function fromDateInput(value: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date.toISOString();
}

export function teamAddress(scout: string, pets: { name: string }[]): string {
  const scoutName = scout.trim();
  const petNames = pets.map((pet) => pet.name.trim()).filter(Boolean);
  if (scoutName && petNames.length > 0) return `${scoutName} & the Elf Pets Team (${nameList(petNames)})`;
  if (scoutName) return scoutName;
  if (petNames.length > 0) return `the Elf Pets Team (${nameList(petNames)})`;
  return 'the elf team';
}

export function nameList(names: string[]): string {
  const clean = names.map((name) => name.trim()).filter(Boolean);
  if (clean.length === 0) return 'the household';
  if (clean.length === 1) return clean[0];
  if (clean.length === 2) return `${clean[0]} & ${clean[1]}`;
  return `${clean.slice(0, -1).join(', ')} & ${clean[clean.length - 1]}`;
}

export function traitValues(traits: Traits): number[] {
  return [traits.kindness, traits.helpfulness, traits.bedtime, traits.cleanliness, traits.spirit];
}

export function overallScore(child: Child): number {
  const values = traitValues(child.traits);
  return clamp(Math.round(values.reduce((sum, value) => sum + value, 0) / values.length), 0, 100);
}

export function displayScore(child: Child): number {
  return clamp(Math.round(child.score), 0, 100);
}

export function standingLooksListed(label: string): boolean {
  return !/watch|encouragement|review|naughty/i.test(label);
}

export function nudgeTraits(traits: Traits, delta: number): Traits {
  const next = { ...traits };
  (Object.keys(next) as (keyof Traits)[]).forEach((key) => {
    next[key] = clamp(Math.round(next[key] + delta), 0, 100);
  });
  return next;
}

export function niceListStanding(score: number): { label: string; listed: boolean } {
  if (score >= 85) return { label: 'ON THE NICE LIST', listed: true };
  if (score >= 70) return { label: 'NICE LIST WATCH', listed: false };
  return { label: 'ELF ENCOURAGEMENT', listed: false };
}

export function statusTone(value: string): 'good' | 'warn' | 'neutral' {
  const text = value.toLowerCase();
  if (/review|investigation|warning|denied|needs|skirmish|sock|hold|paused/.test(text)) return 'warn';
  if (/excellent|high|100|active|secure|approved|clear|outstanding|legendary|overflow|sparkling|moon|good|perfect/.test(text)) {
    return 'good';
  }
  return 'neutral';
}

export function cycleValue(row: StatusRow): string {
  const options = row.options.includes(row.value) ? row.options : [...row.options, row.value];
  const index = Math.max(0, options.indexOf(row.value));
  return options[(index + 1) % options.length];
}

export function stageIndex(stage: string): number {
  const index = GIFT_STAGES.indexOf(stage as GiftStage);
  return index < 0 ? 0 : index;
}

export function recentObservations(child: Child, count = 3): Observation[] {
  return [...child.observations].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, count);
}

export type FlatObservation = Observation & { childId: string; childName: string; color: string };

export function allObservations(children: Child[]): FlatObservation[] {
  return children
    .flatMap((child) =>
      child.observations.map((observation) => ({
        ...observation,
        childId: child.id,
        childName: child.name,
        color: child.color,
      })),
    )
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export function paySummary(shifts: Shift[], rate: number): { hours: number; regular: number; overtime: number; canes: number } {
  let regular = 0;
  let overtime = 0;
  for (const shift of shifts) {
    const hours = Math.max(0, shift.hours);
    regular += Math.min(8, hours);
    overtime += Math.max(0, hours - 8);
  }
  return {
    hours: regular + overtime,
    regular,
    overtime,
    canes: regular * rate + overtime * rate * 1.5,
  };
}

export function formatNum(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function splitSentences(text: string): string[] {
  const trimmed = text.replace(/\s+/g, ' ').trim();
  if (!trimmed) return [];
  const parts = trimmed.match(/[^.!?]+[.!?]+(?:["')\]]+)?|[^.!?]+$/g) ?? [trimmed];
  const sentences = parts.map((part) => part.trim()).filter(Boolean);
  return sentences.length > 0 ? sentences : [trimmed];
}

export function letterPreview(body: string): string {
  const sentence = splitSentences(body)[0] ?? body;
  return sentence.length > 92 ? `${sentence.slice(0, 90).trim()}…` : sentence;
}

export function uid(prefix: string): string {
  const rand = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${rand}`;
}
