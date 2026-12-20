import { normalizeHex } from './colors';
import type { Observation } from '../types';

/** Readable winter ink used when a detail line has no saved color. */
export const DEFAULT_DETAIL_COLOR = '#86efac';

export function defaultObservationColor(fallback?: string): string {
  return normalizeHex(fallback ?? '', DEFAULT_DETAIL_COLOR);
}

export function observationColor(observation: Pick<Observation, 'color'>, fallback?: string): string {
  return normalizeHex(observation.color, defaultObservationColor(fallback));
}

export function selectObservationLine(
  selected: Record<string, string>,
  childId: string,
  observationId: string,
): Record<string, string> {
  return { ...selected, [childId]: observationId };
}

export function clearObservationLine(selected: Record<string, string>, childId: string, observationId?: string): Record<string, string> {
  if (observationId && selected[childId] !== observationId) return selected;
  if (!(childId in selected)) return selected;
  const next = { ...selected };
  delete next[childId];
  return next;
}

export function applyObservationColor(observations: Observation[], observationId: string, nextColor: string): Observation[] {
  const color = defaultObservationColor(nextColor);
  return observations.map((item) => (item.id === observationId ? { ...item, color } : item));
}

export function applyObservationText(observations: Observation[], observationId: string, text: string): Observation[] {
  const clean = text.slice(0, 280);
  return observations.map((item) => (item.id === observationId ? { ...item, text: clean } : item));
}
