import type { SantaMessage } from '../types';
import { uid } from './logic';

export type LetterDraft = {
  from?: string;
  subject: string;
  body: string;
  signature?: string;
  at?: string;
};

export type LetterPatch = Partial<Pick<SantaMessage, 'from' | 'subject' | 'body' | 'signature' | 'at' | 'unread'>>;

const FROM_MAX = 40;
const SUBJECT_MAX = 80;
const BODY_MAX = 4000;
const SIGNATURE_MAX = 40;

export function clipLetterField(value: string, max: number): string {
  return value.slice(0, max);
}

export function createLetter(draft: LetterDraft): SantaMessage | null {
  const subject = draft.subject.trim().slice(0, SUBJECT_MAX);
  const body = draft.body.trim().slice(0, BODY_MAX);
  if (subject.length < 3 || body.length < 8) return null;
  const from = (draft.from ?? 'Santa Claus').trim().slice(0, FROM_MAX) || 'Santa Claus';
  const signature = (draft.signature ?? 'Santa').trim().slice(0, SIGNATURE_MAX) || 'Santa';
  const at = draft.at && !Number.isNaN(Date.parse(draft.at)) ? new Date(draft.at).toISOString() : new Date().toISOString();
  return {
    id: uid('msg'),
    from,
    subject,
    body,
    signature,
    at,
    unread: true,
  };
}

export function applyLetterPatch(message: SantaMessage, patch: LetterPatch, commit = false): SantaMessage {
  const nextFrom = patch.from !== undefined ? clipLetterField(patch.from, FROM_MAX) : message.from;
  const nextSubject = patch.subject !== undefined ? clipLetterField(patch.subject, SUBJECT_MAX) : message.subject;
  const nextBody = patch.body !== undefined ? clipLetterField(patch.body, BODY_MAX) : message.body;
  const nextSignature = patch.signature !== undefined ? clipLetterField(patch.signature, SIGNATURE_MAX) : message.signature;
  const nextAt =
    patch.at !== undefined && !Number.isNaN(Date.parse(patch.at)) ? new Date(patch.at).toISOString() : message.at;

  return {
    ...message,
    from: commit ? nextFrom.trim() || message.from : nextFrom,
    subject: commit ? nextSubject.trim() || message.subject : nextSubject,
    body: commit ? nextBody.trim() || message.body : nextBody,
    signature: commit ? nextSignature.trim() || message.signature : nextSignature,
    at: nextAt,
    unread: patch.unread ?? message.unread,
  };
}

export function toDateTimeLocal(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocal(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}
