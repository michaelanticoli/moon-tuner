/**
 * A line-drawn Moon showing the real lit fraction.
 *
 * The lit region is the outer limb on the lit side plus the terminator,
 * an ellipse whose half-width is |1 − 2k| × r for illuminated fraction k.
 * Waxing Moons are lit on the right (as seen from the northern hemisphere).
 */
interface MoonGlyphProps {
  illumination: number;
  waxing: boolean;
  size?: number;
  className?: string;
  /** Stroke width in viewBox units (viewBox is 100). */
  stroke?: number;
  title?: string;
}

/** SVG path for the lit part of a Moon of radius r centred at (cx, cy). Empty when new. */
export function moonLitPath(cx: number, cy: number, r: number, illumination: number, waxing: boolean): string {
  const k = Math.max(0, Math.min(1, illumination));
  if (k <= 0.005) return "";
  if (k >= 0.995) {
    return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
  }
  const rx = Math.abs(1 - 2 * k) * r;
  const limbSweep = waxing ? 1 : 0;
  const termSweep = k > 0.5 ? (waxing ? 1 : 0) : waxing ? 0 : 1;
  return `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${limbSweep} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${termSweep} ${cx} ${cy - r} Z`;
}

export function MoonGlyph({ illumination, waxing, size = 24, className, stroke = 1.5, title }: MoonGlyphProps) {
  const r = 46;
  const c = 50;
  const d = moonLitPath(c, c, r, illumination, waxing);

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title && <title>{title}</title>}
      <circle cx={c} cy={c} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} />
      {d && <path d={d} fill="currentColor" />}
    </svg>
  );
}
