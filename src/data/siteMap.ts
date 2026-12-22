/**
 * Moontuner site map — the single source of truth for the redesigned site.
 *
 * Structure:  Room  →  Section (subcategory)  →  Entry
 *
 * Every surface reads from here: the header menus, the mobile drawer, the
 * footer, each room's hub page, breadcrumbs, and the homepage index.
 * To add, rename or move a page, change it here and nowhere else.
 *
 * Works (books, volumes, decks, records, forthcoming tools) live in
 * LIBRARY_WORKS below. Each one has its own page at /library/{slug}, and a
 * room can cross-list a work by linking to that page.
 */

export type EntryStatus = "live" | "new" | "free" | "forthcoming" | "private";

export interface SiteEntry {
  label: string;
  href: string;
  /** One line, shown in hubs and menus. */
  line: string;
  status?: EntryStatus;
  /** Full URL to another site; opens in the same tab. */
  external?: boolean;
}

export interface SiteSection {
  key: string;
  title: string;
  entries: SiteEntry[];
}

export type RoomKey = "sky" | "sound" | "practice" | "toolkit" | "library";

export interface SiteRoom {
  key: RoomKey;
  n: string;
  /** Short name used in the menu bar. */
  label: string;
  /** The verb that names what a visitor does here. */
  verb: string;
  href: string;
  /** One sentence for hubs, the homepage and menus. */
  line: string;
  sections: SiteSection[];
}

export const CHAPERONE_URL = "https://lunar-chaperone.lovable.app";
export const CONTACT_EMAIL = "hello@moontuner.xyz";

// ─── Library works ─────────────────────────────────────────────────────────

export type WorkStatus = "available" | "read-online" | "private" | "forthcoming";

export interface LibraryWork {
  slug: string;
  title: string;
  /** Shelf key, see LIBRARY_SHELVES. */
  shelf: string;
  format: string;
  status: WorkStatus;
  /** Subjects, used for the subject filter on /library. */
  subjects: string[];
  /** Short factual line. Leave empty rather than invent copy. */
  line?: string;
  /** Where the work can be read, used or bought, if anywhere yet. */
  link?: { label: string; href: string; external?: boolean };
  /** Volumes inside a multi-volume work. */
  parts?: string[];
}

export const LIBRARY_SHELVES: { key: string; title: string; line: string }[] = [
  { key: "method", title: "The Method", line: "The Moontuner Method and its companions." },
  { key: "quantumelodic", title: "The Quantumelodic Meta System", line: "The core documentation, the Codex, and the Symphonic Ephemeris." },
  { key: "rites", title: "The Rites", line: "Standalone working documents, timed to the live lunar phase." },
  { key: "sound", title: "Sound & Song", line: "Music written for the sky and for the body." },
  { key: "movement", title: "Momentum", line: "Works on motion, timing and sustained change." },
  { key: "decks", title: "Decks", line: "Tarot and oracle objects." },
];

export const WORK_STATUS_LABEL: Record<WorkStatus, string> = {
  available: "Available",
  "read-online": "Read online",
  private: "Private edition",
  forthcoming: "Forthcoming",
};

export const LIBRARY_WORKS: LibraryWork[] = [
  // The Method
  {
    slug: "phasecraft",
    title: "PHASECRAFT: The Moontuner Method",
    shelf: "method",
    format: "Book",
    status: "available",
    subjects: ["Lunar guidance", "Astrology", "Methodology"],
    line: "Eight phases, twelve signs, ninety-six signatures. The book behind the system, with a live companion online.",
    link: { label: "Open the reader's companion", href: "/book" },
  },
  {
    slug: "lunar-chaperone",
    title: "The Lunar Chaperone",
    shelf: "method",
    format: "Procedural Workbook",
    status: "available",
    subjects: ["Lunar guidance", "Methodology"],
    line: "Twenty-four half-moon workbooks in one continuous loop.",
    link: { label: "Open the Lunar Chaperone", href: CHAPERONE_URL, external: true },
  },
  {
    slug: "phasecraft-harmonics-intensive",
    title: "Phasecraft Harmonics Intensive",
    shelf: "method",
    format: "5-Day Curriculum",
    status: "private",
    subjects: ["Lunar guidance", "Sound", "Methodology"],
  },
  {
    slug: "ikigai",
    title: "Ikigai",
    shelf: "method",
    format: "Toolkit Instrument",
    status: "forthcoming",
    subjects: ["Manifestation", "Methodology"],
  },
  // Quantumelodic
  {
    slug: "quantumelodic-system",
    title: "The Quantumelodic System",
    shelf: "quantumelodic",
    format: "Core Documentation",
    status: "private",
    subjects: ["Sound", "Astrology", "Physics"],
    link: { label: "Hear it applied: the Astro-Harmonic Symphony", href: "/quantumelodic" },
  },
  {
    slug: "codex-notation-system",
    title: "The Codex Notation System",
    shelf: "quantumelodic",
    format: "Systems Framework",
    status: "private",
    subjects: ["Sound", "Methodology"],
    link: { label: "Read the Codex Notation Reference", href: "/rites/series/the-codex-notation-reference.html", external: true },
  },
  {
    slug: "symphonic-ephemeris",
    title: "Quantumelodic Symphonic Ephemeris",
    shelf: "quantumelodic",
    format: "Strategic Mapping · Five Volumes",
    status: "private",
    subjects: ["Sound", "Astrology"],
    parts: ["Vol. I", "Vol. II", "Vol. III", "Vol. IV", "Vol. V", "Back Matter: Reference / Appendices"],
    link: { label: "Commission a personal étude", href: "/services" },
  },
  {
    slug: "cosmic-pragmatic-synergy",
    title: "Cosmic Pragmatic Synergy",
    shelf: "quantumelodic",
    format: "Theoretical Framework",
    status: "private",
    subjects: ["Physics", "Energy", "Manifestation"],
  },
  // Rites
  {
    slug: "the-lens-rite",
    title: "The Lens Rite",
    shelf: "rites",
    format: "Press Volume",
    status: "read-online",
    subjects: ["Methodology", "Manifestation"],
    line: "How you see is a decision you keep making.",
    link: { label: "Read The Lens Rite", href: "/rites/the-lens-rite.html", external: true },
  },
  {
    slug: "the-arrival-rite",
    title: "The Arrival Rite",
    shelf: "rites",
    format: "Press Volume",
    status: "read-online",
    subjects: ["Methodology", "Lunar guidance"],
    line: "On timing, thresholds, and getting there on purpose.",
    link: { label: "Read The Arrival Rite", href: "/rites/the-arrival-rite.html", external: true },
  },
  {
    slug: "working-rites",
    title: "The Working Rites",
    shelf: "rites",
    format: "Nine Working Documents",
    status: "read-online",
    subjects: ["Energy", "Manifestation", "Methodology"],
    line: "Nine behavioral recalibrations: Sabotage, Mirror, Scar, Foundation, Severance, Seal, Forge, Threshold, Discipleship.",
    link: { label: "Open the Rites catalogue", href: "/rites" },
  },
  {
    slug: "the-codex",
    title: "The Codex",
    shelf: "rites",
    format: "Capstone Rite · Twelve Stations",
    status: "read-online",
    subjects: ["Methodology"],
    line: "Master integration — the capstone rite.",
    link: { label: "Read The Codex", href: "/rites/series/the-codex.html", external: true },
  },
  // Sound & Song
  {
    slug: "zodiac-lullabies",
    title: "Zodiac Lullabies",
    shelf: "sound",
    format: "Lullabies",
    status: "forthcoming",
    subjects: ["Sound", "Astrology"],
  },
  {
    slug: "tonic-music",
    title: "Tonic Music",
    shelf: "sound",
    format: "Generated Compositions",
    status: "forthcoming",
    subjects: ["Sound", "Energy"],
  },
  // Momentum
  {
    slug: "choreography-of-momentum",
    title: "The Choreography of Momentum",
    shelf: "movement",
    format: "Volume",
    status: "forthcoming",
    subjects: ["Manifestation", "Methodology"],
  },
  // Decks
  {
    slug: "moontuner-tarot",
    title: "Moontuner Tarot",
    shelf: "decks",
    format: "Tarot Decks",
    status: "forthcoming",
    subjects: ["Tarot"],
  },
];

export function workBySlug(slug: string) {
  return LIBRARY_WORKS.find((w) => w.slug === slug);
}

// ─── Rooms ─────────────────────────────────────────────────────────────────

export const ROOMS: SiteRoom[] = [
  {
    key: "sky",
    n: "01",
    label: "Sky",
    verb: "Read",
    href: "/sky",
    line: "The Moon right now — phase, sign and signature — and the maps for reading it.",
    sections: [
      {
        key: "now",
        title: "Now",
        entries: [
          { label: "Today's Signature", href: "/phasecraft", line: "Tonight's phase and sign, read through the ninety-six" },
          { label: "Today's Directive", href: "/today", line: "One instruction for today" },
          { label: "Moon Phase Today", href: "/moon-phase-today", line: "Illumination and the next-phase countdown" },
          { label: "The Moon", href: "/the-moon", line: "Live lunar status" },
        ],
      },
      {
        key: "maps",
        title: "Maps",
        entries: [
          { label: "The 96 Matrix", href: "/phasecraft/matrix", line: "Every phase × sign signature" },
          { label: "Lunar Calendar", href: "/phasecraft/calendar", line: "Plan by phase and sign" },
          { label: "The Lunar System", href: "/lunar-system", line: "The full phase–sign framework" },
          { label: "Lunar Science", href: "/phasecraft/science", line: "The astronomy under the method" },
        ],
      },
    ],
  },
  {
    key: "sound",
    n: "02",
    label: "Sound",
    verb: "Hear",
    href: "/sound",
    line: "Your birth chart as music — make a song in minutes, or commission the full symphony.",
    sections: [
      {
        key: "make",
        title: "Make",
        entries: [
          { label: "Chart Song Studio", href: "/sound/compose", line: "Turn your birth chart into a song, free, in your browser", status: "new" },
          { label: "Natal Harmonic Generator", href: "/natal-harmonic", line: "Scales and frequencies from your chart" },
          { label: "Harmonic Profile", href: "/harmonic-profile", line: "Your natal moon archetype", status: "free" },
        ],
      },
      {
        key: "commission",
        title: "Commission",
        entries: [
          { label: "Astro-Harmonic Symphony", href: "/quantumelodic", line: "Your chart composed as music, with a narrated reading" },
          { label: "Symphonic Ephemeris Étude", href: "/services", line: "A personal étude from the Quantumelodic volumes" },
        ],
      },
      {
        key: "listen",
        title: "Listen",
        entries: [
          { label: "Zodiac Lullabies", href: "/library/zodiac-lullabies", line: "Lullabies for the twelve signs", status: "forthcoming" },
          { label: "Tonic Music", href: "/library/tonic-music", line: "Generated compositions", status: "forthcoming" },
        ],
      },
    ],
  },
  {
    key: "practice",
    n: "03",
    label: "Practice",
    verb: "Practice",
    href: "/practice",
    line: "Programs, school and rites that walk the cycle with you, phase by phase.",
    sections: [
      {
        key: "programs",
        title: "Programs",
        entries: [
          { label: "Lunar Chaperone", href: CHAPERONE_URL, external: true, line: "Twenty-four half-moon workbooks, opening on the half-cycle overhead now" },
          { label: "Workbook Program", href: "/program", line: "All twenty-four half-cycles, gap-free" },
          { label: "Persona Edition", href: "/program/persona", line: "The cycle read against your own birth moment" },
          { label: "Program Portal", href: "/program/portal", line: "Your place in the arc" },
        ],
      },
      {
        key: "school",
        title: "School",
        entries: [
          { label: "Phasecraft School", href: "/school", line: "Learn the method, module by module" },
          { label: "Curriculum", href: "/school/curriculum", line: "Six modules, eight weeks" },
          { label: "Student Portal", href: "/school/portal", line: "Your lessons and progress" },
        ],
      },
      {
        key: "rituals",
        title: "Rites & Rituals",
        entries: [
          { label: "The Rites", href: "/rites", line: "Press volumes, working rites, and the Codex" },
          { label: "Digital Smudging", href: "/digital-smudging", line: "Intentional digital clearing" },
        ],
      },
    ],
  },
  {
    key: "toolkit",
    n: "04",
    label: "Toolkit",
    verb: "Time",
    href: "/toolkit",
    line: "The MOONtuner Toolkit — one set of birth details, a full year of timing.",
    sections: [
      {
        key: "year",
        title: "Your Year",
        entries: [
          { label: "Personal Lunar Map", href: "/lunar-reports", line: "Your 12-month lunar arc and power days" },
          { label: "Lunar Cipher", href: "/lunar-cipher", line: "The lunar calendar over your chart" },
          { label: "Cazimi Punchcard", href: "/cazimi", line: "Your yearly windows of solar renewal" },
          { label: "Total Tuner", href: "/total-tuner", line: "Every report in one document" },
        ],
      },
      {
        key: "self",
        title: "Your Purpose",
        entries: [
          { label: "Ikigai", href: "/library/ikigai", line: "Purpose mapping, timed to your chart", status: "forthcoming" },
        ],
      },
      {
        key: "sessions",
        title: "Sessions",
        entries: [
          { label: "1:1 Sessions", href: "/sessions", line: "Tarot, astro-harmonic and piano-étude sessions" },
          { label: "Services", href: "/services", line: "Commissions and service tiers" },
        ],
      },
    ],
  },
  {
    key: "library",
    n: "05",
    label: "Library",
    verb: "Study",
    href: "/library",
    line: "The books, volumes, rites, decks and records — the full Moontuner catalogue.",
    sections: [
      {
        key: "shelves",
        title: "Shelves",
        entries: LIBRARY_SHELVES.map((s) => ({ label: s.title, href: `/library#${s.key}`, line: s.line })),
      },
      {
        key: "read",
        title: "Read",
        entries: [
          { label: "Readers of PHASECRAFT", href: "/book", line: "Start here if you have the book" },
          { label: "Journal", href: "/journal", line: "Reflections and directives" },
          { label: "Explore", href: "/explore", line: "Guides to lunar timing" },
          { label: "Free Lunar Guide", href: "/free-guide", line: "An introduction to lunar timing", status: "free" },
        ],
      },
      {
        key: "foundations",
        title: "Foundations",
        entries: [
          { label: "Manifesto", href: "/manifesto", line: "Seven declarations for living with the Moon" },
          { label: "The Method", href: "/method", line: "The Phasecraft methodology" },
          { label: "Philosophy", href: "/philosophy", line: "Resonance, not prediction" },
          { label: "About", href: "/about", line: "Michael Moontuner and the system" },
        ],
      },
    ],
  },
];

export const UTILITY_LINKS: SiteEntry[] = [
  { label: "Start Here", href: "/start", line: "The ways into Moontuner" },
  { label: "About", href: "/about", line: "" },
  { label: "Contact", href: `mailto:${CONTACT_EMAIL}`, line: "", external: true },
];

export const LEGAL_LINKS: SiteEntry[] = [
  { label: "Privacy", href: "/privacy", line: "" },
  { label: "Terms", href: "/terms", line: "" },
];

// ─── Helpers ───────────────────────────────────────────────────────────────

export function roomByKey(key: RoomKey) {
  return ROOMS.find((r) => r.key === key)!;
}

function pathOf(href: string) {
  return href.split("#")[0];
}

/** The room that owns a pathname: its hub, or any entry inside it. */
export function roomForPath(pathname: string): SiteRoom | null {
  if (pathname === "/") return null;
  for (const room of ROOMS) {
    if (pathname === room.href || pathname.startsWith(`${room.href}/`)) return room;
  }
  for (const room of ROOMS) {
    for (const s of room.sections) {
      for (const e of s.entries) {
        if (e.external) continue;
        const p = pathOf(e.href);
        if (p !== "/" && (pathname === p || pathname.startsWith(`${p}/`))) return room;
      }
    }
  }
  return null;
}

/** Every entry in a flat list, de-duplicated by href (for the homepage index). */
export function allEntries(): (SiteEntry & { room: SiteRoom; section: SiteSection })[] {
  const seen = new Set<string>();
  const out: (SiteEntry & { room: SiteRoom; section: SiteSection })[] = [];
  for (const room of ROOMS) {
    for (const section of room.sections) {
      if (room.key === "library" && section.key === "shelves") continue;
      for (const e of section.entries) {
        if (seen.has(e.href)) continue;
        seen.add(e.href);
        out.push({ ...e, room, section });
      }
    }
  }
  return out;
}

export function isExternal(href: string) {
  return /^(https?:|mailto:)/.test(href) || href.endsWith(".html");
}
