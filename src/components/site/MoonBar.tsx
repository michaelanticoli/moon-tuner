import { Link } from "react-router-dom";
import { MoonGlyph } from "@/components/editorial/MoonGlyph";
import { formatCountdown, useLiveMoon } from "@/components/editorial/useLiveMoon";

/**
 * The slim live-Moon strip at the very top of every page.
 * Phase · sign · degree on the left, illumination and signature in the
 * middle, the next phase on the right. Collapses gracefully on phones.
 */
export function MoonBar() {
  const moon = useLiveMoon();

  return (
    <div className="bg-black text-white">
      <div className="mx-auto flex h-[var(--site-moonbar-h)] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        {moon ? (
          <>
            <Link
              to={moon.href}
              className="ed-label group flex min-w-0 items-center gap-2 text-[0.625rem] tracking-[0.12em] text-white sm:gap-2.5 sm:tracking-[0.2em]"
              aria-label={`The Moon now: ${moon.phaseName} in ${moon.signName} ${moon.degree}, ${Math.round(moon.illumination * 100)} percent illuminated. Open signature ${moon.signature} of 96.`}
            >
              <MoonGlyph illumination={moon.illumination} waxing={moon.waxing} size={12} stroke={8} className="shrink-0" />
              <span className="truncate">
                {moon.phaseName}
                <span className="text-white/50"> in </span>
                {moon.signName}
                <span className="hidden text-white/60 sm:inline"> {moon.degree}</span>
              </span>
            </Link>
            <p className="ed-label hidden text-[0.625rem] tracking-[0.2em] text-white/60 md:block" aria-hidden="true">
              {Math.round(moon.illumination * 100)}% lit · Signature {moon.signature} / 96
            </p>
            <p
              className="ed-label shrink-0 text-[0.625rem] tracking-[0.12em] text-white/60 sm:tracking-[0.2em]"
              title={`${moon.nextPhaseName} in ${formatCountdown(moon.nextPhaseInMs)}`}
            >
              <span className="hidden sm:inline">{moon.nextPhaseName} in </span>
              <span className="sr-only sm:hidden">{moon.nextPhaseName} in </span>
              <span className="text-white">{formatCountdown(moon.nextPhaseInMs)}</span>
            </p>
          </>
        ) : (
          <p className="ed-label text-[0.625rem] tracking-[0.2em] text-white/60">Moontuner · Lunar Alignment System</p>
        )}
      </div>
    </div>
  );
}
