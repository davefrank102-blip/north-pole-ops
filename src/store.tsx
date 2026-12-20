/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createDefaultState } from './defaults';
import { clamp, nudgeTraits, cycleValue, uid } from './lib/logic';
import { loadState, saveState } from './lib/storage';
import { applyLetterPatch, createLetter, type LetterDraft, type LetterPatch } from './lib/letters';
import { normalizeHex } from './lib/colors';
import { applyObservationColor, applyObservationText, defaultObservationColor } from './lib/observations';
import { ELF_PET_KINDS, type AppState, type Child, type ElfPet, type Gift, type Note, type NoteKind, type Shift, type Tone, type Traits } from './types';

export type Toast = { id: string; text: string };

type MissionPatch = Partial<
  Pick<AppState, 'familyName' | 'location' | 'scoutElf' | 'assignmentLabel' | 'missionStatus' | 'nextReport'>
>;

type StoreValue = {
  state: AppState;
  toasts: Toast[];
  toast: (text: string) => void;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
  updateMission: (patch: MissionPatch) => void;
  cycleStatus: (id: string) => void;
  setStatus: (id: string, value: string, commit?: boolean) => void;
  nudgeChild: (id: string, delta: number) => void;
  setTraits: (id: string, traits: Traits) => void;
  addObservation: (childId: string, text: string, tone: Tone, updateScore: boolean) => string | null;
  removeObservation: (childId: string, observationId: string) => void;
  setGift: (id: string, patch: Partial<Gift>) => void;
  addChild: () => string;
  updateChild: (id: string, patch: Partial<Pick<Child, 'name' | 'age' | 'color' | 'statusColor' | 'detailsColor' | 'role' | 'interests'>>) => void;
  setChildReport: (id: string, patch: { score?: number; standing?: string }) => void;
  updateObservation: (childId: string, observationId: string, text: string) => void;
  setObservationColor: (childId: string, observationId: string, color: string) => void;
  removeChild: (id: string) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  addMessage: (draft: LetterDraft) => void;
  updateMessage: (id: string, patch: LetterPatch, commit?: boolean) => void;
  removeMessage: (id: string) => void;
  addNote: (input: { title: string; body: string; kind: NoteKind }) => void;
  updateNote: (id: string, patch: Partial<Pick<Note, 'title' | 'body' | 'kind'>>) => void;
  removeNote: (id: string) => void;
  addCup: () => void;
  addTreat: () => void;
  updatePet: (id: string, patch: Partial<Omit<ElfPet, 'id'>>) => void;
  addPet: () => string;
  removePet: (id: string) => void;
  setVacationDenied: () => void;
  addShift: (input: { at: string; hours: number; cups: number; note: string }) => void;
  removeShift: (id: string) => void;
  setCaneRate: (rate: number) => void;
  setPrefs: (patch: Partial<AppState['prefs']>) => void;
  replaceState: (next: AppState) => void;
  reset: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

const PALETTE = ['#fb7185', '#4ade80', '#60a5fa', '#f0c14a', '#c084fc', '#f97316'];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const id = window.setTimeout(() => saveState(state), 120);
    return () => window.clearTimeout(id);
  }, [state]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const toast = useCallback((text: string) => {
    const id = uid('toast');
    setToasts((list) => [...list, { id, text }].slice(-4));
    const timer = window.setTimeout(() => {
      setToasts((list) => list.filter((item) => item.id !== id));
    }, 3400);
    timers.current.push(timer);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((list) => list.filter((item) => item.id !== id));
  }, []);

  const clearToasts = useCallback(() => setToasts([]), []);

  const updateMission = useCallback((patch: MissionPatch) => {
    setState((current) => ({ ...current, ...patch }));
  }, []);

  const cycleStatus = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      statuses: current.statuses.map((row) => (row.id === id ? { ...row, value: cycleValue(row) } : row)),
    }));
  }, []);

  const setStatus = useCallback((id: string, value: string, commit = false) => {
    setState((current) => ({
      ...current,
      statuses: current.statuses.map((row) => {
        if (row.id !== id) return row;
        const next = (commit ? value.trim() : value).slice(0, 60);
        if (commit && !next) return row;
        const options = commit && next && !row.options.includes(next) ? [...row.options, next].slice(0, 8) : row.options;
        return { ...row, value: next, options };
      }),
    }));
  }, []);

  const nudgeChild = useCallback(
    (id: string, delta: number) => {
      setState((current) => ({
        ...current,
        children: current.children.map((child) => (child.id === id ? { ...child, traits: nudgeTraits(child.traits, delta) } : child)),
      }));
      toast(delta >= 0 ? 'Nice List score nudged up.' : 'Nice List score nudged down.');
    },
    [toast],
  );

  const setTraits = useCallback((id: string, traits: Traits) => {
    const next = { ...traits };
    (Object.keys(next) as (keyof Traits)[]).forEach((key) => {
      next[key] = clamp(Math.round(next[key]), 0, 100);
    });
    setState((current) => ({
      ...current,
      children: current.children.map((child) => (child.id === id ? { ...child, traits: next } : child)),
    }));
  }, []);

  const addObservation = useCallback(
    (childId: string, body: string, tone: Tone, updateScore: boolean) => {
      const clean = body.trim().slice(0, 280);
      if (!clean) return null;
      const observationId = uid('obs');
      setState((current) => ({
        ...current,
        children: current.children.map((child) => {
          if (child.id !== childId) return child;
          const observation = {
            id: observationId,
            text: clean,
            tone,
            at: new Date().toISOString(),
            color: defaultObservationColor(child.detailsColor),
          };
          return {
            ...child,
            traits: updateScore ? nudgeTraits(child.traits, tone === 'positive' ? 1 : -1) : child.traits,
            observations: [observation, ...child.observations].slice(0, 40),
          };
        }),
      }));
      toast(tone === 'positive' ? 'Nice List note filed.' : 'Elf review note filed.');
      return observationId;
    },
    [toast],
  );

  const updateObservation = useCallback((childId: string, observationId: string, text: string) => {
    setState((current) => ({
      ...current,
      children: current.children.map((child) =>
        child.id === childId
          ? {
              ...child,
              observations: applyObservationText(child.observations, observationId, text),
            }
          : child,
      ),
    }));
  }, []);

  const setObservationColor = useCallback((childId: string, observationId: string, color: string) => {
    setState((current) => ({
      ...current,
      children: current.children.map((child) =>
        child.id === childId
          ? {
              ...child,
              observations: applyObservationColor(child.observations, observationId, color),
            }
          : child,
      ),
    }));
  }, []);

  const removeObservation = useCallback((childId: string, observationId: string) => {
    setState((current) => ({
      ...current,
      children: current.children.map((child) =>
        child.id === childId
          ? { ...child, observations: child.observations.filter((item) => item.id !== observationId) }
          : child,
      ),
    }));
  }, []);

  const setGift = useCallback((id: string, patch: Partial<Gift>) => {
    setState((current) => ({
      ...current,
      children: current.children.map((child) => {
        if (child.id !== id) return child;
        const gift = { ...child.gift, ...patch };
        gift.codename = gift.codename.slice(0, 48);
        gift.label = gift.label.slice(0, 40);
        gift.note = gift.note.slice(0, 200);
        gift.progress = clamp(Math.round(gift.progress), 0, 100);
        return { ...child, gift };
      }),
    }));
  }, []);

  const addChild = useCallback(() => {
    const id = uid('kid');
    setState((current) => {
      const child: Child = {
        id,
        name: 'New Name',
        age: 6,
        color: PALETTE[current.children.length % PALETTE.length],
        statusColor: '#86efac',
        detailsColor: PALETTE[current.children.length % PALETTE.length],
        role: 'Newest recruit',
        interests: 'Wonder',
        traits: { kindness: 95, helpfulness: 94, bedtime: 90, cleanliness: 88, spirit: 97 },
        score: 93,
        standing: 'ON THE NICE LIST',
        observations: [],
        gift: {
          codename: 'Workshop Surprise',
          stage: 'Designing',
          progress: 12,
          label: 'Designing',
          note: 'Codenames only. No peeking near the tree.',
        },
      };
      return { ...current, children: [...current.children, child].slice(0, 12) };
    });
    return id;
  }, []);

  const updateChild = useCallback((id: string, patch: Partial<Pick<Child, 'name' | 'age' | 'color' | 'statusColor' | 'detailsColor' | 'role' | 'interests'>>) => {
    setState((current) => ({
      ...current,
      children: current.children.map((child) => {
        if (child.id !== id) return child;
        const age = patch.age === undefined ? child.age : Number.isFinite(patch.age) ? clamp(Math.round(patch.age), 0, 25) : child.age;
        return {
          ...child,
          ...patch,
          age,
          color: patch.color !== undefined ? normalizeHex(patch.color, child.color) : child.color,
          statusColor: patch.statusColor !== undefined ? normalizeHex(patch.statusColor, child.statusColor) : child.statusColor,
          detailsColor: patch.detailsColor !== undefined ? normalizeHex(patch.detailsColor, child.detailsColor) : child.detailsColor,
        };
      }),
    }));
  }, []);

  const setChildReport = useCallback((id: string, patch: { score?: number; standing?: string }) => {
    setState((current) => ({
      ...current,
      children: current.children.map((child) => {
        if (child.id !== id) return child;
        return {
          ...child,
          score: patch.score === undefined || !Number.isFinite(patch.score) ? child.score : clamp(Math.round(patch.score), 0, 100),
          standing: patch.standing === undefined ? child.standing : patch.standing.slice(0, 48),
        };
      }),
    }));
  }, []);

  const removeChild = useCallback(
    (id: string) => {
      setState((current) => ({ ...current, children: current.children.filter((child) => child.id !== id) }));
      toast('Name removed from the Nice List.');
    },
    [toast],
  );

  const markRead = useCallback((id: string) => {
    setState((current) => {
      if (!current.messages.some((message) => message.id === id && message.unread)) return current;
      return {
        ...current,
        messages: current.messages.map((message) => (message.id === id ? { ...message, unread: false } : message)),
      };
    });
  }, []);

  const markAllRead = useCallback(() => {
    setState((current) => ({
      ...current,
      messages: current.messages.map((message) => ({ ...message, unread: false })),
    }));
  }, []);

  const addMessage = useCallback(
    (draft: LetterDraft) => {
      const message = createLetter(draft);
      if (!message) return;
      setState((current) => ({ ...current, messages: [message, ...current.messages].slice(0, 40) }));
      toast("Santa's note is on the desk.");
    },
    [toast],
  );

  const updateMessage = useCallback((id: string, patch: LetterPatch, commit = false) => {
    setState((current) => ({
      ...current,
      messages: current.messages.map((message) => (message.id === id ? applyLetterPatch(message, patch, commit) : message)),
    }));
  }, []);

  const removeMessage = useCallback(
    (id: string) => {
      setState((current) => ({ ...current, messages: current.messages.filter((message) => message.id !== id) }));
      toast('Message taken off the desk.');
    },
    [toast],
  );

  const addNote = useCallback(
    (input: { title: string; body: string; kind: NoteKind }) => {
      const title = input.title.trim().slice(0, 80);
      const body = input.body.trim().slice(0, 1000);
      if (!title || !body) return;
      const note: Note = { id: uid('note'), title, body, kind: input.kind, at: new Date().toISOString() };
      setState((current) => ({ ...current, notes: [note, ...current.notes].slice(0, 80) }));
      toast('Field note saved.');
    },
    [toast],
  );

  const updateNote = useCallback((id: string, patch: Partial<Pick<Note, 'title' | 'body' | 'kind'>>) => {
    setState((current) => ({
      ...current,
      notes: current.notes.map((note) => {
        if (note.id !== id) return note;
        return {
          ...note,
          title: patch.title !== undefined ? patch.title.slice(0, 80) : note.title,
          body: patch.body !== undefined ? patch.body.slice(0, 1000) : note.body,
          kind: patch.kind ?? note.kind,
        };
      }),
    }));
  }, []);

  const removeNote = useCallback((id: string) => {
    setState((current) => ({ ...current, notes: current.notes.filter((note) => note.id !== id) }));
  }, []);

  const addCup = useCallback(() => {
    setState((current) => ({ ...current, hotChocolateCups: clamp(current.hotChocolateCups + 1, 0, 999) }));
    toast('Another cup for the thermos.');
  }, [toast]);

  const addTreat = useCallback(() => {
    setState((current) => ({ ...current, treatsDispensed: clamp(current.treatsDispensed + 1, 0, 999) }));
    toast('A treat hits the bowl.');
  }, [toast]);

  const updatePet = useCallback((id: string, patch: Partial<Omit<ElfPet, 'id'>>) => {
    setState((current) => ({
      ...current,
      pets: current.pets.map((pet) => {
        if (pet.id !== id) return pet;
        const next = { ...pet, ...patch };
        next.name = next.name.slice(0, 40);
        next.species = next.species.slice(0, 40);
        next.detail = next.detail.slice(0, 40);
        next.role = next.role.slice(0, 48);
        next.meter = clamp(Math.round(next.meter), 0, 100);
        if (!ELF_PET_KINDS.includes(next.kind)) next.kind = pet.kind;
        return next;
      }),
    }));
  }, []);

  const addPet = useCallback(() => {
    const id = uid('pet');
    const pet: ElfPet = {
      id,
      name: 'New Pet',
      kind: 'fox',
      species: 'Elf Pet',
      detail: '',
      role: 'Extra Watch',
      meter: 80,
    };
    setState((current) => ({ ...current, pets: [...current.pets, pet].slice(0, 8) }));
    toast('A new Elf Pet joined the squad.');
    return id;
  }, [toast]);

  const removePet = useCallback(
    (id: string) => {
      setState((current) => ({ ...current, pets: current.pets.filter((pet) => pet.id !== id) }));
      toast('Elf Pet sent back to the workshop.');
    },
    [toast],
  );

  const setVacationDenied = useCallback(() => {
    setState((current) => ({ ...current, vacation: 'STILL DENIED — Santa' }));
    toast('Vacation request: STILL DENIED.');
  }, [toast]);

  const addShift = useCallback(
    (input: { at: string; hours: number; cups: number; note: string }) => {
      const hours = clamp(Math.round(input.hours * 10) / 10, 0, 24);
      const cups = clamp(Math.round(input.cups), 0, 30);
      if (hours <= 0 && cups <= 0) return;
      const shift: Shift = { id: uid('shift'), at: input.at, hours, cups, note: input.note.trim().slice(0, 180) };
      setState((current) => ({
        ...current,
        shifts: [shift, ...current.shifts].slice(0, 120),
        hotChocolateCups: clamp(current.hotChocolateCups + cups, 0, 999),
      }));
      toast('Shift logged in the payroll book.');
    },
    [toast],
  );

  const removeShift = useCallback(
    (id: string) => {
      setState((current) => ({ ...current, shifts: current.shifts.filter((shift) => shift.id !== id) }));
      toast('Shift erased. The cocoa stays drunk.');
    },
    [toast],
  );

  const setCaneRate = useCallback((rate: number) => {
    setState((current) => ({ ...current, caneRate: clamp(Math.round(rate), 1, 12) }));
  }, []);

  const setPrefs = useCallback((patch: Partial<AppState['prefs']>) => {
    setState((current) => ({
      ...current,
      prefs: {
        ...current.prefs,
        ...patch,
      },
    }));
  }, []);

  const replaceState = useCallback((next: AppState) => setState(next), []);

  const reset = useCallback(() => {
    setState(createDefaultState());
    toast('Mission restored to the Frank family defaults.');
  }, [toast]);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      toasts,
      toast,
      dismissToast,
      clearToasts,
      updateMission,
      cycleStatus,
      setStatus,
      nudgeChild,
      setTraits,
      addObservation,
      removeObservation,
      setGift,
      addChild,
      updateChild,
      setChildReport,
      updateObservation,
      setObservationColor,
      removeChild,
      markRead,
      markAllRead,
      addMessage,
      updateMessage,
      removeMessage,
      addNote,
      updateNote,
      removeNote,
      addCup,
      addTreat,
      updatePet,
      addPet,
      removePet,
      setVacationDenied,
      addShift,
      removeShift,
      setCaneRate,
      setPrefs,
      replaceState,
      reset,
    }),
    [
      state,
      toasts,
      toast,
      dismissToast,
      clearToasts,
      updateMission,
      cycleStatus,
      setStatus,
      nudgeChild,
      setTraits,
      addObservation,
      removeObservation,
      setGift,
      addChild,
      updateChild,
      setChildReport,
      updateObservation,
      setObservationColor,
      removeChild,
      markRead,
      markAllRead,
      addMessage,
      updateMessage,
      removeMessage,
      addNote,
      updateNote,
      removeNote,
      addCup,
      addTreat,
      updatePet,
      addPet,
      removePet,
      setVacationDenied,
      addShift,
      removeShift,
      setCaneRate,
      setPrefs,
      replaceState,
      reset,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside StoreProvider');
  return value;
}
