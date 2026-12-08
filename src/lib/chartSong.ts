/**
 * Chart Song — birth moment → natal chart → score, entirely in the browser.
 *
 * - Place → coordinates: OpenStreetMap Nominatim (no key).
 * - Coordinates → IANA time zone: timeapi.io (no key). The UTC offset is then
 *   worked out for the *birth date* with Intl, so historical daylight-saving
 *   rules apply (a current-offset lookup would be wrong for half the year).
 * - Planet longitudes: astronomy-engine, geocentric, true ecliptic of date.
 * - Ascendant: apparent sidereal time + true obliquity of date.
 *
 * The chart then feeds chartToScore (src/utils/chartToScore.ts), the same
 * mapping the rest of the Quantumelodic tools use.
 */
import * as Astronomy from "astronomy-engine";
import type { ChartData, PlanetPosition } from "@/types/astrology";

export const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

export const BODIES: { name: string; symbol: string }[] = [
  { name: "Sun", symbol: "☉" },
  { name: "Moon", symbol: "☽" },
  { name: "Mercury", symbol: "☿" },
  { name: "Venus", symbol: "♀" },
  { name: "Mars", symbol: "♂" },
  { name: "Jupiter", symbol: "♃" },
  { name: "Saturn", symbol: "♄" },
  { name: "Uranus", symbol: "♅" },
  { name: "Neptune", symbol: "♆" },
  { name: "Pluto", symbol: "♇" },
];

export interface Place {
  lat: number;
  lon: number;
  name: string;
  timeZone: string | null;
}

const norm = (d: number) => ((d % 360) + 360) % 360;

// ─── Place and time ────────────────────────────────────────────────────────

export async function resolvePlace(query: string, signal?: AbortSignal): Promise<Place> {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`,
    { signal, headers: { Accept: "application/json" } },
  );
  if (!res.ok) throw new Error("The place search is unavailable right now. Please try again in a moment.");
  const data = (await res.json()) as { lat: string; lon: string; display_name: string }[];
  if (!data?.length) throw new Error(`We couldn't find "${query}". Try adding the country, e.g. "Lyon, France".`);
  const lat = parseFloat(data[0].lat);
  const lon = parseFloat(data[0].lon);

  let timeZone: string | null = null;
  try {
    const tz = await fetch(`https://timeapi.io/api/TimeZone/coordinate?latitude=${lat}&longitude=${lon}`, { signal });
    if (tz.ok) {
      const j = (await tz.json()) as { timeZone?: string };
      if (j.timeZone && isValidTimeZone(j.timeZone)) timeZone = j.timeZone;
    }
  } catch {
    /* fall back to longitude below */
  }
  return { lat, lon, name: data[0].display_name, timeZone };
}

function isValidTimeZone(tz: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** Offset of `timeZone` from UTC, in minutes, at the instant `utcMs`. */
function tzOffsetMinutes(utcMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - utcMs) / 60000);
}

/**
 * The UTC instant for a wall-clock date and time at a place.
 * Uses the IANA zone when known; otherwise solar time from longitude
 * (flagged as approximate so the UI can say so).
 */
export function birthInstant(
  date: string,
  time: string,
  place: Place,
): { utc: Date; offsetMinutes: number; approximate: boolean } {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const wall = Date.UTC(y, m - 1, d, hh, mm);

  if (place.timeZone) {
    // Two passes settle the offset across DST boundaries.
    let off = tzOffsetMinutes(wall, place.timeZone);
    off = tzOffsetMinutes(wall - off * 60000, place.timeZone);
    return { utc: new Date(wall - off * 60000), offsetMinutes: off, approximate: false };
  }
  const off = Math.round((place.lon / 15) * 60);
  return { utc: new Date(wall - off * 60000), offsetMinutes: off, approximate: true };
}

// ─── Chart ─────────────────────────────────────────────────────────────────

function bodyLongitude(name: string, t: Astronomy.AstroTime): number {
  if (name === "Moon") return norm(Astronomy.EclipticGeoMoon(t).lon);
  const v = Astronomy.GeoVector(name as Astronomy.Body, t, true);
  return norm(Astronomy.Ecliptic(v).elon);
}

/** Ascendant longitude: apparent sidereal time, true obliquity of date. */
export function ascendant(t: Astronomy.AstroTime, lat: number, lon: number): number {
  const ramc = norm(Astronomy.SiderealTime(t) * 15 + lon) * (Math.PI / 180);
  const eps = Astronomy.e_tilt(t).tobl * (Math.PI / 180);
  const phi = lat * (Math.PI / 180);
  const asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)));
  return norm((asc * 180) / Math.PI);
}

function position(name: string, symbol: string, lon: number, retro: boolean): PlanetPosition {
  const idx = Math.floor(lon / 30);
  return { name, symbol, degree: lon, sign: SIGNS[idx], signNumber: idx + 1, isRetrograde: retro };
}

export interface NatalChart extends ChartData {
  timeKnown: boolean;
}

export function computeChart(utc: Date, place: Place, timeKnown: boolean): NatalChart {
  const t = Astronomy.MakeTime(utc);
  const before = Astronomy.MakeTime(new Date(utc.getTime() - 12 * 3600_000));
  const after = Astronomy.MakeTime(new Date(utc.getTime() + 12 * 3600_000));

  const planets: PlanetPosition[] = BODIES.map(({ name, symbol }) => {
    const lon = bodyLongitude(name, t);
    let retro = false;
    if (name !== "Sun" && name !== "Moon") {
      const delta = ((bodyLongitude(name, after) - bodyLongitude(name, before) + 540) % 360) - 180;
      retro = delta < 0;
    }
    return position(name, symbol, lon, retro);
  });

  if (timeKnown) planets.push(position("Ascendant", "AC", ascendant(t, place.lat, place.lon), false));

  const sun = planets[0];
  const moon = planets[1];
  const asc = planets.find((p) => p.name === "Ascendant");
  return {
    planets,
    sunSign: sun.sign,
    moonSign: moon.sign,
    ascendant: asc?.sign ?? "Unknown",
    source: "moontuner-browser",
    timeKnown,
  };
}

export function formatPosition(p: PlanetPosition): string {
  const inSign = p.degree % 30;
  const d = Math.floor(inSign);
  const m = Math.floor((inSign - d) * 60);
  return `${d}°${String(m).padStart(2, "0")}' ${p.sign}`;
}
