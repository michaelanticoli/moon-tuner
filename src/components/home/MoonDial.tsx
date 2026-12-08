import { Link } from "react-router-dom";
import { moonLitPath } from "@/components/editorial/MoonGlyph";
import { SIGN_GLYPHS, SIGN_NAMES, formatCountdown, type LiveMoon } from "@/components/editorial/useLiveMoon";

/**
 * The homepage Moon clock — a monochrome instrument.
 *
 *   outer ring  twelve signs, marker at the Moon's ecliptic longitude
 *   inner ring  eight phases (45° each, per PHASECRAFT ch. 1), marker at the phase angle
 *   centre      the Moon, drawn at its real illuminated fraction
 *
 * 0° sits at the top and angles run clockwise, so the dial reads like a clock.
 */
const C = 200;
const R_OUT = 192;
const R_SIGN_IN = 158;
const R_PHASE = 128;
const R_MOON = 84;

const PHASE_SHORT = ["New", "Wax. Crescent", "First Qtr", "Wax. Gibbous", "Full", "Wan. Gibbous", "Last Qtr", "Wan. Crescent"];

function polar(r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
}

function sector(r1: number, r2: number, a1: number, a2: number) {
  const p1 = polar(r2, a1);
  const p2 = polar(r2, a2);
  const p3 = polar(r1, a2);
  const p4 = polar(r1, a1);
  const large = a2 - a1 > 180 ? 1 : 0;
  return `M ${p1.x} ${p1.y} A ${r2} ${r2} 0 ${large} 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${r1} ${r1} 0 ${large} 0 ${p4.x} ${p4.y} Z`;
}

export function MoonDial({ moon }: { moon: LiveMoon }) {
  const signIdx = moon.sign - 1;
  const phaseIdx = moon.phase - 1;
  const lonMark = polar(R_OUT + 0.5, moon.longitude);
  const lonIn = polar(R_SIGN_IN, moon.longitude);
  const lonOut = polar(R_OUT, moon.longitude);
  const phMark = polar(R_PHASE, moon.phaseAngle);
  const phIn = polar(R_PHASE - 14, moon.phaseAngle);

  return (
    <figure className="w-full">
      <svg
        viewBox="0 0 400 400"
        className="mx-auto block h-auto w-full max-w-[460px] text-black"
        role="img"
        aria-label={`Moon clock: ${moon.phaseName}, ${Math.round(moon.illumination * 100)} percent illuminated, in ${moon.signName} at ${moon.degree}.`}
      >
        {/* Current sign sector and phase sector, lightly toned */}
        <path d={sector(R_SIGN_IN, R_OUT, signIdx * 30, signIdx * 30 + 30)} fill="currentColor" fillOpacity="0.07" />
        <path d={sector(R_PHASE - 14, R_PHASE, phaseIdx * 45, phaseIdx * 45 + 45)} fill="currentColor" fillOpacity="0.07" />

        {/* Rings */}
        <circle cx={C} cy={C} r={R_OUT} fill="none" stroke="currentColor" strokeWidth="0.75" />
        <circle cx={C} cy={C} r={R_SIGN_IN} fill="none" stroke="currentColor" strokeWidth="0.5" />
        <circle cx={C} cy={C} r={R_PHASE} fill="none" stroke="currentColor" strokeWidth="0.75" />
        <circle cx={C} cy={C} r={R_PHASE - 14} fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.5" />

        {/* Sign divisions, glyphs, and 10° decan ticks */}
        {SIGN_NAMES.map((name, i) => {
          const a = i * 30;
          const p1 = polar(R_SIGN_IN, a);
          const p2 = polar(R_OUT, a);
          const g = polar((R_SIGN_IN + R_OUT) / 2, a + 15);
          return (
            <g key={name}>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="currentColor" strokeWidth="0.5" />
              {[10, 20].map((d) => {
                const t1 = polar(R_OUT - 4, a + d);
                const t2 = polar(R_OUT, a + d);
                return <line key={d} x1={t1.x} y1={t1.y} x2={t2.x} y2={t2.y} stroke="currentColor" strokeOpacity="0.4" strokeWidth="0.5" />;
              })}
              <text
                x={g.x}
                y={g.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="15"
                fill="currentColor"
                fillOpacity={i === signIdx ? 1 : 0.45}
                style={{ fontFamily: "'Segoe UI Symbol','Noto Sans Symbols 2','Apple Symbols',sans-serif" }}
              >
                {SIGN_GLYPHS[i]}
              </text>
            </g>
          );
        })}

        {/* Phase divisions and labels */}
        {PHASE_SHORT.map((label, i) => {
          const a = i * 45;
          const p1 = polar(R_PHASE - 14, a);
          const p2 = polar(R_PHASE, a);
          const l = polar(R_PHASE + 15, a + 22.5);
          return (
            <g key={label + i}>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="currentColor" strokeWidth="0.75" />
              <text
                x={l.x}
                y={l.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="6.5"
                letterSpacing="1.2"
                fill="currentColor"
                fillOpacity={i === phaseIdx ? 1 : 0.45}
                style={{ fontFamily: "Inter, system-ui, sans-serif", textTransform: "uppercase", fontWeight: 500 }}
              >
                {label.toUpperCase()}
              </text>
            </g>
          );
        })}

        {/* Longitude marker */}
        <line x1={lonIn.x} y1={lonIn.y} x2={lonOut.x} y2={lonOut.y} stroke="currentColor" strokeWidth="1.5" />
        <circle cx={lonMark.x} cy={lonMark.y} r="4" fill="currentColor" />

        {/* Phase-angle marker */}
        <line x1={phIn.x} y1={phIn.y} x2={phMark.x} y2={phMark.y} stroke="currentColor" strokeWidth="1.5" />
        <circle cx={phMark.x} cy={phMark.y} r="3" fill="white" stroke="currentColor" strokeWidth="1.25" />

        {/* The Moon */}
        <circle cx={C} cy={C} r={R_MOON} fill="white" stroke="currentColor" strokeWidth="1" />
        {moonLitPath(C, C, R_MOON, moon.illumination, moon.waxing) && (
          <path d={moonLitPath(C, C, R_MOON, moon.illumination, moon.waxing)} fill="currentColor" />
        )}
      </svg>

      <figcaption className="sr-only">
        Outer ring: the twelve signs, with a dot at the Moon's position. Inner ring: the eight phases, with a marker at the
        Moon's angle from the Sun.
      </figcaption>
    </figure>
  );
}

/** The readout that sits with the dial. */
export function MoonReadout({ moon, now }: { moon: LiveMoon; now: Date }) {
  const rows: { k: string; v: React.ReactNode }[] = [
    { k: "Phase", v: moon.phaseName },
    { k: "Sign", v: `${moon.signName} ${moon.degree}` },
    { k: "Illumination", v: `${Math.round(moon.illumination * 100)}%` },
    {
      k: "Signature",
      v: (
        <Link to={moon.href} className="ed-link">
          {moon.signature} / 96
        </Link>
      ),
    },
    { k: moon.nextPhaseName, v: `in ${formatCountdown(moon.nextPhaseInMs)}` },
    {
      k: "Local time",
      v: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ];
  return (
    <dl className="grid grid-cols-2 border-t border-black sm:grid-cols-3">
      {rows.map((r) => (
        <div key={r.k} className="border-b border-black/15 py-4 pr-4">
          <dt className="ed-label text-black/40">{r.k}</dt>
          <dd className="mt-1.5 text-[1.0625rem] font-light leading-snug">{r.v}</dd>
        </div>
      ))}
    </dl>
  );
}
