import { niceListStanding, overallScore } from './lib/logic';
import type { AppState, Child, ElfPet, Note, Observation, SantaMessage, Shift, StatusRow } from './types';

function withDetailColor(color: string, observations: Array<Omit<Observation, 'color'>>): Observation[] {
  return observations.map((item) => ({ ...item, color }));
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

function daysAgoAt(days: number, hour: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 15, 0, 0);
  return date.toISOString();
}

const statuses: StatusRow[] = [
  {
    id: 'parents',
    label: 'Parent Cooperation',
    value: 'Excellent',
    options: ['Excellent', 'Outstanding', 'Very Good', 'Good', 'Needs a Cookie'],
  },
  {
    id: 'siblings',
    label: 'Sibling Arguments',
    value: 'Under Investigation',
    options: ['Under Investigation', 'Negotiations Open', 'Minor Skirmish', 'Peace Treaty Holding', 'All Clear'],
  },
  {
    id: 'bedrooms',
    label: 'Bedroom Cleanliness',
    value: 'Requires Further Review',
    options: ['Requires Further Review', 'Socks on the Floor', 'Improving', 'Almost Elf Approved', 'Sparkling'],
  },
  {
    id: 'spirit',
    label: 'Christmas Spirit',
    value: '100%',
    options: ['100%', '112% (extra festive)', 'Over the Moon', '98%', 'Warming Up'],
  },
  {
    id: 'kindness',
    label: 'Holiday Kindness',
    value: 'High',
    options: ['High', 'Very High', 'Overflowing', 'Legendary', 'Warm & Steady'],
  },
];

function frankChildren(): Child[] {
  const drafted: Array<Omit<Child, 'score' | 'standing'>> = [
    {
      id: 'brielle',
      name: 'Brielle',
      age: 11,
      color: '#fb7185',
      statusColor: '#86efac',
      detailsColor: '#fda4af',
      role: 'Big sister',
      interests: 'Theater, singing, Marvel',
      traits: { kindness: 98, helpfulness: 97, bedtime: 94, cleanliness: 90, spirit: 100 },
      observations: withDetailColor('#fda4af', [
        {
          id: 'obs-brielle-room',
          text: 'Bedroom cleanliness — needs improvement.',
          tone: 'review',
          at: hoursAgo(3),
        },
        {
          id: 'obs-brielle-sister',
          text: 'Big-sister duty: helped Dylan find his other slipper without being asked.',
          tone: 'positive',
          at: hoursAgo(20),
        },
        {
          id: 'obs-brielle-stage',
          text: 'Directed a living-room rehearsal and took a bow.',
          tone: 'positive',
          at: hoursAgo(27),
        },
        {
          id: 'obs-brielle-marvel',
          text: 'Marvel trivia at breakfast. Knowledge level: Avenger.',
          tone: 'positive',
          at: hoursAgo(50),
        },
      ]),
      gift: {
        codename: 'Project Starlight',
        stage: 'In Production',
        progress: 82,
        label: 'In Production',
        note: 'Spotlight-safe wrapping. Do not hum the finale near the tree.',
      },
    },
    {
      id: 'juliette',
      name: 'Juliette',
      age: 7,
      color: '#4ade80',
      statusColor: '#86efac',
      detailsColor: '#86efac',
      role: 'Middle sibling',
      interests: 'Making things, helping',
      traits: { kindness: 98, helpfulness: 96, bedtime: 91, cleanliness: 88, spirit: 97 },
      observations: withDetailColor('#86efac', [
        {
          id: 'obs-juliette-talks',
          text: 'Sibling negotiations — under review.',
          tone: 'review',
          at: hoursAgo(4),
        },
        {
          id: 'obs-juliette-help',
          text: 'Set the table before anyone asked.',
          tone: 'positive',
          at: hoursAgo(22),
        },
        {
          id: 'obs-juliette-art',
          text: 'Made a paper-snowflake garland for the hallway.',
          tone: 'positive',
          at: hoursAgo(30),
        },
        {
          id: 'obs-juliette-energy',
          text: 'Energy level: officially elf-certified.',
          tone: 'positive',
          at: hoursAgo(70),
        },
      ]),
      gift: {
        codename: 'Workshop Surprise #2',
        stage: 'Gift Wrapping',
        progress: 78,
        label: 'Wrapping Bay',
        note: 'Glitter protocol is in effect. Elves are washing their hands.',
      },
    },
    {
      id: 'dylan',
      name: 'Dylan',
      age: 5,
      color: '#60a5fa',
      statusColor: '#86efac',
      detailsColor: '#93c5fd',
      role: 'Youngest sibling',
      interests: 'Play, wonder, sharing',
      traits: { kindness: 99, helpfulness: 96, bedtime: 94, cleanliness: 96, spirit: 100 },
      observations: withDetailColor('#93c5fd', [
        {
          id: 'obs-dylan-room',
          text: 'Bedroom cleanliness — needs a little elf encouragement.',
          tone: 'review',
          at: hoursAgo(5),
        },
        {
          id: 'obs-dylan-joy',
          text: 'Holiday excitement is at maximum jingle.',
          tone: 'positive',
          at: hoursAgo(18),
        },
        {
          id: 'obs-dylan-share',
          text: 'Shared the good crayons. Santa noticed.',
          tone: 'positive',
          at: hoursAgo(42),
        },
      ]),
      gift: {
        codename: 'Cinnamon Comet',
        stage: 'Sleigh Loaded',
        progress: 85,
        label: 'Sleigh Staging',
        note: 'Parked at the ramp, not locked in. He shakes boxes.',
      },
    },
  ];
  return drafted.map((child) => {
    const score = overallScore({ ...child, score: 0, standing: '' });
    return { ...child, score, standing: niceListStanding(score).label };
  });
}

function frankMessages(): SantaMessage[] {
  return [
    {
      id: 'msg-underway',
      from: 'Santa Claus',
      subject: 'December Mission is Officially Underway',
      signature: 'Santa',
      at: hoursAgo(2),
      unread: true,
      body: `Pennsy & the Elf Pets Team (Bryant, Powder & Minty),

Your December assignment for the Frank family of Manasquan is officially underway. I am counting on all four of you.

Pennsy, you are the lead scout. Keep the hiding spots clever and the reports honest. Bryant, the St. Bernard, is on kindness patrol for Brielle, Juliette, and Dylan. Powder, the arctic fox, keeps the aurora glow soft in the hallway so nobody startles. Minty, the reindeer, minds the sleigh magic and stays very quiet near the tree.

Brielle has been filling the house with songs and scenes. That big-sister heart is one of the brightest things on the Jersey Shore. If she casts Pennsy in the musical, take a bow, then get back to your posts. Bryant can applaud from the doorway.

Juliette is making things, fixing things, and helping before anyone asks. Her kindness is not a performance. Powder, write it down while the snowflakes are still on the table.

Dylan is five, sweet, and already an expert in wonder. He is sharing, he is giggling, and he will spot a reindeer if Minty jingles. Choose wisely.

Bedrooms still need a look, and a few sibling negotiations are open. None of that changes the headline: Brielle, Juliette, and Dylan are on the Nice List.

File your report tonight at midnight. Keep the magic going.`,
    },
    {
      id: 'msg-magic',
      from: 'Santa Claus',
      subject: 'Keep the Magic Going',
      signature: 'Santa',
      at: hoursAgo(26),
      unread: true,
      body: `Pennsy & the Elf Pets Team (Bryant, Powder & Minty),

A reminder from the workshop. You move when the house is quiet. You do not wave while Brielle, Juliette, or Dylan is looking. You leave just enough proof that something wonderful happened.

Pennsy's hot cocoa stipend remains approved. Bryant's kindness patrol, Powder's aurora glow, and Minty's sleigh magic reserve all stay on the board. Elf Pet treats are dispensed, not raided. Candy-cane payroll posts at three canes an hour. Vacation requests remain denied. Christmas is not a weekend.

I am proud of the four of you.`,
    },
    {
      id: 'msg-nicelist',
      from: 'Santa Claus',
      subject: 'Nice List — Frank Household',
      signature: 'Santa',
      at: hoursAgo(50),
      unread: true,
      body: `Pennsy & the Elf Pets Team (Bryant, Powder & Minty),

The preliminary scan for Brielle, Juliette, and Dylan is strong. Christmas spirit is at the top of the meter. Bryant already logged the kindness. I still want a fresh note from Pennsy on bedtime and bedrooms before the final list locks.

Do not say the gift codenames near the tree. Project Starlight stays a secret. So do Workshop Surprise Number Two and Cinnamon Comet. Minty, that means you too, even if the sleigh magic is humming.

Leave the report where I can find it.`,
    },
    {
      id: 'msg-orders',
      from: 'Santa Claus',
      subject: 'Field Orders for the Jersey Shore',
      signature: 'Santa',
      at: hoursAgo(96),
      unread: false,
      body: `Pennsy & the Elf Pets Team (Bryant, Powder & Minty),

Manasquan is your listening post until Christmas morning. Pennsy watches the bookshelf. Powder takes the hallway, where the aurora glow hides a white tail. Bryant keeps the chair full of stuffed animals, and Dylan says goodnight to all of them, including the big dog. Minty stays off the rug so the reindeer bells stay a rumor.

Bring me one true kind thing Brielle did, one Juliette did, and one Dylan did. I read every line.

The sleigh is being packed. Do not peek, and do not let them peek.`,
    },
  ];
}

function frankNotes(): Note[] {
  return [
    {
      id: 'note-bookshelf',
      kind: 'hiding',
      title: 'Bookshelf, act two',
      at: hoursAgo(8),
      body: 'Pennsy stood on the third shelf with a tiny paper script. Brielle walked past humming a scale and did not look up. Bryant held still by the door on kindness patrol. Victory.',
    },
    {
      id: 'note-candle',
      kind: 'hiding',
      title: 'Windowsill candle',
      at: daysAgoAt(1, 21),
      body: 'Powder tucked the white tail behind the kitchen candle while Juliette made paper snowflakes. The aurora glow stayed low. The arctic fox remained theoretical. The garland is excellent.',
    },
    {
      id: 'note-chair',
      kind: 'hiding',
      title: "Dylan's chair",
      at: daysAgoAt(2, 20),
      body: "Bryant sat very still among the stuffed animals, St. Bernard ears folded, kindness patrol unofficially off duty. Dylan said goodnight to all of them, including the big dog, and did not blow the cover. Minty did not jingle. He is either very kind or very onto us.",
    },
    {
      id: 'note-cocoa',
      kind: 'field',
      title: 'Cocoa rations',
      at: daysAgoAt(3, 23),
      body: 'Thermos is holding for Pennsy. Sprinkles on the midnight cocoa were requested, smiled at, and not approved. Bryant, Powder, and Minty each got one treat from the dispenser. Candy-cane payroll remains three canes an hour. Sleigh magic reserve is steady.',
    },
  ];
}

function frankShifts(): Shift[] {
  return [
    {
      id: 'shift-1',
      at: daysAgoAt(1, 21),
      hours: 5.5,
      cups: 1,
      note: 'Pennsy on a quiet night. Dylan shared crayons. Bryant logged the kindness.',
    },
    {
      id: 'shift-2',
      at: daysAgoAt(2, 18),
      hours: 9,
      cups: 1,
      note: 'Pennsy on a full musical stakeout. Powder kept the glow dim. Overtime justified.',
    },
    {
      id: 'shift-3',
      at: daysAgoAt(3, 19),
      hours: 7,
      cups: 1,
      note: "Pennsy watched Juliette's snowflake operation. Minty almost jingled.",
    },
    {
      id: 'shift-4',
      at: daysAgoAt(4, 20),
      hours: 6.5,
      cups: 1,
      note: 'Pennsy on bookshelf recon while Brielle rehearsed. Squad stayed put.',
    },
  ];
}

function frankPets(): ElfPet[] {
  return [
    {
      id: 'pet-bryant',
      name: 'Bryant',
      kind: 'dog',
      species: 'Dog',
      detail: 'St. Bernard',
      role: 'Kindness Patrol',
      meter: 92,
    },
    {
      id: 'pet-powder',
      name: 'Powder',
      kind: 'fox',
      species: 'Arctic Fox',
      detail: '',
      role: 'Aurora Glow',
      meter: 86,
    },
    {
      id: 'pet-minty',
      name: 'Minty',
      kind: 'reindeer',
      species: 'Reindeer',
      detail: '',
      role: 'Sleigh Magic Reserve',
      meter: 90,
    },
  ];
}

export function createDefaultState(): AppState {
  return {
    schema: 4,
    familyName: 'Frank Family',
    location: 'Manasquan, NJ',
    scoutElf: 'Pennsy',
    pets: frankPets(),
    treatsDispensed: 6,
    assignmentLabel: '',
    missionStatus: 'ACTIVE',
    nextReport: 'Tonight at Midnight',
    children: frankChildren(),
    statuses,
    messages: frankMessages(),
    notes: frankNotes(),
    shifts: frankShifts(),
    hotChocolateCups: 4,
    caneRate: 3,
    vacation: 'Denied',
    prefs: { snow: true },
  };
}
