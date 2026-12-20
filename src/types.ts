export type Tone = 'positive' | 'review';

export type Observation = {
  id: string;
  text: string;
  tone: Tone;
  at: string;
  color: string;
};

export type GiftStage =
  | 'Designing'
  | 'In Production'
  | 'Quality Check'
  | 'Gift Wrapping'
  | 'Sleigh Loaded';

export type Gift = {
  codename: string;
  stage: GiftStage;
  progress: number;
  label: string;
  note: string;
};

export type Traits = {
  kindness: number;
  helpfulness: number;
  bedtime: number;
  cleanliness: number;
  spirit: number;
};

export type Child = {
  id: string;
  name: string;
  age: number;
  color: string;
  statusColor: string;
  detailsColor: string;
  role: string;
  interests: string;
  traits: Traits;
  score: number;
  standing: string;
  observations: Observation[];
  gift: Gift;
};

export type StatusRow = {
  id: string;
  label: string;
  value: string;
  options: string[];
};

export type SantaMessage = {
  id: string;
  from: string;
  subject: string;
  body: string;
  signature: string;
  at: string;
  unread: boolean;
};

export type NoteKind = 'hiding' | 'field';

export type Note = {
  id: string;
  title: string;
  body: string;
  at: string;
  kind: NoteKind;
};

export type Shift = {
  id: string;
  at: string;
  hours: number;
  cups: number;
  note: string;
};

export const ELF_PET_KINDS = ['dog', 'fox', 'reindeer'] as const;
export type ElfPetKind = (typeof ELF_PET_KINDS)[number];

export type ElfPet = {
  id: string;
  name: string;
  kind: ElfPetKind;
  species: string;
  detail: string;
  role: string;
  meter: number;
};

export type VacationState = 'Denied' | 'STILL DENIED — Santa';

export type Preferences = {
  snow: boolean;
};

export type AppState = {
  schema: 4;
  familyName: string;
  location: string;
  scoutElf: string;
  pets: ElfPet[];
  treatsDispensed: number;
  assignmentLabel: string;
  missionStatus: string;
  nextReport: string;
  children: Child[];
  statuses: StatusRow[];
  messages: SantaMessage[];
  notes: Note[];
  shifts: Shift[];
  hotChocolateCups: number;
  caneRate: number;
  vacation: VacationState;
  prefs: Preferences;
};

