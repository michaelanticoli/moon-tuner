import { useSyncExternalStore } from "react";
import { getMoonState, phaseName, formatDegree } from "@/phasecraft/lib/moon";

export const SIGN_NAMES = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

export const SIGN_GLYPHS = ["♈︎", "♉︎", "♊︎", "♋︎", "♌︎", "♍︎", "♎︎", "♏︎", "♐︎", "♑︎", "♒︎", "♓︎"] as const;

export interface LiveMoon {
  phase: number;
  sign: number;
  phaseName: string;
  signName: string;
  signGlyph: string;
  /** e.g. 14°22' */
  degree: string;
  /** 0–1 */
  illumination: number;
  waxing: boolean;
  /** 0–360, Moon's angle ahead of the Sun. */
  phaseAngle: number;
  /** 0–360, Moon's geocentric ecliptic longitude (0 = 0° Aries). */
  longitude: number;
  /** 1–96, position in the Phasecraft matrix. */
  signature: number;
  /** Route to the live signature page, e.g. /phasecraft/signature/10-2 */
  href: string;
  nextPhaseName: string;
  /** Milliseconds until the next phase begins. */
  nextPhaseInMs: number;
  computedAt: number;
}

function read(): LiveMoon | null {
  try {
    const now = new Date();
    const s = getMoonState(now);
    return {
      phase: s.phase,
      sign: s.sign,
      phaseName: phaseName(s.phase),
      signName: SIGN_NAMES[s.sign - 1],
      signGlyph: SIGN_GLYPHS[s.sign - 1],
      degree: formatDegree(s.degreeInSign),
      illumination: s.illumination,
      waxing: s.waxing,
      phaseAngle: s.phaseAngle,
      longitude: s.eclipticLon,
      signature: (s.sign - 1) * 8 + s.phase,
      href: `/phasecraft/signature/${s.sign}-${s.phase}`,
      nextPhaseName: s.nextPhaseName,
      nextPhaseInMs: s.nextPhaseInDays * 86400000,
      computedAt: now.getTime(),
    };
  } catch {
    return null;
  }
}

// One shared clock for every subscriber (header bar, footer, homepage),
// recomputed once a minute while anything is listening.
let current: LiveMoon | null = typeof window === "undefined" ? null : read();
const listeners = new Set<() => void>();
let timer: number | undefined;

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (timer === undefined) {
    current = read();
    timer = window.setInterval(() => {
      current = read();
      listeners.forEach((l) => l());
    }, 60_000);
  }
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}

/** The Moon's phase and sign right now, shared across the page, refreshed every minute. */
export function useLiveMoon(): LiveMoon | null {
  return useSyncExternalStore(subscribe, () => current, () => null);
}

/** "2d 4h", "5h 12m", "18m" */
export function formatCountdown(ms: number): string {
  if (!isFinite(ms) || ms <= 0) return "now";
  const m = Math.floor(ms / 60000);
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const min = m % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${min}m`;
  return `${min}m`;
}
