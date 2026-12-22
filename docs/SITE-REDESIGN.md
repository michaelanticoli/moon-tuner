# Moontuner.xyz — Site Redesign (Editorial Edition)

The whole site now sits inside one monochrome, Swedish-editorial shell. The old
`/editorial` concept page became the real homepage, and every page gets the
live Moon in its header and footer.

> **Status:** on branch `claude/happy-newton-ebnwya`. Not live until merged
> into `main` (Hostinger deploys moontuner.xyz from `main`).

---

## 1. Information architecture: five rooms

Every page, tool and book belongs to exactly one **room**. A room has
**sections** (subcategories), and each section has **entries** (the pages).

| # | Room | Verb | Hub | Sections |
| --- | --- | --- | --- | --- |
| 01 | **Sky** | Read | `/sky` | Now · Maps |
| 02 | **Sound** | Hear | `/sound` | Make · Commission · Listen |
| 03 | **Practice** | Practise | `/practice` | Programs · School · Rites & Rituals |
| 04 | **Toolkit** | Time | `/toolkit` | Your Year · Your Purpose · Sessions |
| 05 | **Library** | Study | `/library` | Shelves · Read · Foundations |

Breadcrumbs always read `Home / Room / Page`. Each hub ends with a strip
linking to the other four rooms, so no page is a dead end.

### The one file that drives navigation

**`src/data/siteMap.ts`** is the single source of truth. The header mega-menu,
mobile drawer, footer site map, homepage rooms, hub pages, Library, and the
homepage Index are all generated from it.

- **Add a page to the menus:** add an entry `{ label, href, line, status? }`
  to the right room → section. Status is one of `new`, `free`,
  `forthcoming`, `private` (or omit it for a normal live page).
- **Add a book / volume / deck:** add a work to `LIBRARY_WORKS`. It
  automatically gets a page at `/library/<slug>`, appears on its shelf, and
  shows in the subject filter.
- **External links** (`https://…`, `mailto:`, static `.html` rites) are
  detected automatically and open correctly.
- `CHAPERONE_URL` (Lunar Chaperone app) and `CONTACT_EMAIL` live at the top.

---

## 2. The live Moon, everywhere

| Where | What it shows |
| --- | --- |
| **Moon bar** (top of every page, black strip) | Phase in sign + degree · % lit · signature N/96 · countdown to next phase. Click → tonight's signature page. |
| **Homepage dial** | 400px dial: zodiac ring with decans, eight-phase ring, rendered Moon, markers for the current sign and phase angle. Plus a readout table. |
| **Sky hub** | The same dial and readout. |
| **Footer** (every page) | Moon glyph, phase in sign, position, illumination, next phase. |

All read from one shared store (`useLiveMoon`, refreshed every 60 s) using the
existing astronomy engine, so every display always agrees.

---

## 3. Chart Song Studio — `/sound/compose`

Free, no account. Enter name (optional), date, time (or “I don't know my
birth time”) and place → hear your chart as music → adjust → download WAV.

**How it works** (all in the browser):

1. Place → coordinates (OpenStreetMap) → time zone (timeapi.io).
2. Local birth time → UTC using the time-zone rules *for that date*
   (historical daylight saving handled).
3. Sun → Pluto + Ascendant computed with astronomy-engine; retrograde detected.
   Verified against a reference ephemeris (1 Jan 1990, 12:00 GMT).
4. `chartToScore` (the existing Quantumelodic mapping): Sun sign → key and
   mode; Sun + Moon → tempo; one voice per planet; five sections.
5. `renderScoreLean` renders offline to a WAV (shared reverb bus — about 4×
   faster than the original per-voice renderer, which is kept for Cosmic
   Reading).

**Controls:** play/pause and seek, tempo slider, mute any voice, “Apply
changes” re-render, Download WAV, and a full ensemble table (planet, position,
role, tone).

**Edge cases handled:** unknown birth time (noon chart, no Rising, explained
on screen); time zone lookup down (longitude estimate, flagged); place not
found (clear message); 90-second render timeout with advice; details saved to
the shared birth store, so the other tools are prefilled.

Ends with an upsell to the full Quantumelodic commission.

---

## 4. Files

| Area | Files |
| --- | --- |
| Data | `src/data/siteMap.ts` |
| Shell | `src/components/site/` — `SiteHeader`, `MoonBar`, `SiteFooter`, `EdPage` (page wrapper, breadcrumbs, page head), `SiteLink`, `StatusTag` |
| Homepage | `src/pages/Home.tsx`, `src/components/home/` — `HomeHero`, `MoonDial`, `HomeRooms`, `HomeSong`, `HomeLibrary` |
| Hubs | `src/pages/RoomHub.tsx`, `src/pages/Library.tsx`, `src/pages/LibraryWork.tsx` |
| Studio | `src/pages/ChartSong.tsx`, `src/lib/chartSong.ts`, `renderScoreLean` in `src/utils/tonePlayer.ts` |
| Style | `src/components/editorial/editorial.css` (scoped under `.ed`) |

`Navigation` and `Footer` now render the new header and footer, so all
~55 existing pages picked up the new shell with no per-page edits.

### Routes

| Path | Page |
| --- | --- |
| `/` | New homepage |
| `/sky` `/sound` `/practice` `/toolkit` | Room hubs |
| `/library`, `/library/:slug` | Library and individual works (unknown slug → `/library`) |
| `/sound/compose` | Chart Song Studio |
| `/spiral` | The previous homepage (kept) |
| `/editorial`, `/press` | Redirect to `/` |

---

## 5. Quality checks run

- TypeScript, ESLint, and production build: clean.
- 15 routes × 3 widths (1440 / 820 / 390): no errors, no horizontal scroll,
  Moon bar and footer present.
- 67 internal links from the menus, hubs and Library: all resolve.
- Studio end-to-end: validation → compose → play → mute + tempo → re-render
  (length changes correctly) → WAV download → details saved.
- Header: mega-menu opens and closes (Escape, click outside, route change);
  mobile drawer works; Moon bar fits on phones ≥ 360px.

---

## 6. Content intake — what's needed from you

Nothing below was invented. Where a title, blurb or link is missing, the site
shows only what's known. Fill these in (in `src/data/siteMap.ts`) and the
pages update everywhere.

### Books not yet in the Library
You mentioned books on these subjects; send titles, one-line descriptions,
formats and buy links:

- [ ] Physics
- [ ] Astrology
- [ ] Tarot
- [ ] Energy
- [ ] Manifestation
- [ ] Lunar guidance & methodology (beyond PHASECRAFT)

### Works already listed — details wanted
| Work | Needed |
| --- | --- |
| PHASECRAFT | Buy link (Amazon / shop), cover image |
| Zodiac Lullabies | Format (album? book? both?), release date, where to listen |
| The Choreography of Momentum | One-line description, format, release date |
| Moontuner Tarot (decks) | Deck names, release dates, pre-order link |
| Tonic Music | Wording and listening link (see decision below) |
| Ikigai | Is it a tool, a book, or both? Live link when ready |
| Quantumelodic volumes / Codex | Which are for sale vs. private; prices or access route |
| Lunar Arc | Confirm it is the “Personal Lunar Map” (`/lunar-reports`) or give its own link |
| All works | Cover images (square or 3:4, ideally ≥ 1200px) |

### Decisions to confirm
- [ ] **Tonic Music wording.** The site says “Generated compositions”, and
  doesn't mention Spravato. Decide how much of that story to tell publicly.
- [ ] **“Est. MMXIV” (2014).** Carried over from the concept; confirm the year.
- [ ] **New copy lines** written for this build (homepage intro, room
  descriptions, Studio text). Review the tone.
- [ ] **Lunar Chaperone.** The new menus point to `lunar-chaperone.lovable.app`.
  The old internal `/lunar-chaperone` page still exists (and the old
  `/start` and `/book` pathway cards still point to it). Keep both, or
  redirect it?

---

## 7. Next phase

- Restyle the **interiors** of legacy pages (Phasecraft, Quantumelodic, Program,
  reports…) to the editorial look. They have the new header and footer, but
  their content is still the old dark theme.
- Add covers to Library pages once images arrive.
- Optional: save Chart Songs to an account, shareable song links, MIDI export.
