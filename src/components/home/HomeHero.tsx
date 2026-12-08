import { useEffect, useState } from "react";
import wordmark from "@/assets/moontuner-wordmark.png";
import { useLiveMoon } from "@/components/editorial/useLiveMoon";
import { Reveal } from "@/components/editorial/Reveal";
import { ED_CONTAINER } from "@/components/site/EdPage";
import { MoonDial, MoonReadout } from "./MoonDial";

/**
 * Opening: the wordmark and the system's name on the left, the live Moon
 * clock and its readout on the right. Stacks on phones, wordmark first.
 */
export function HomeHero() {
  const moon = useLiveMoon();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section aria-labelledby="home-title" className="border-b border-black">
      <div className={`${ED_CONTAINER} grid items-center gap-14 py-14 md:py-20 lg:grid-cols-12 lg:gap-10 lg:py-24`}>
        <Reveal immediate className="lg:col-span-6">
          <h1 id="home-title">
            <img
              src={wordmark}
              alt="Moontuner"
              width={1920}
              height={603}
              fetchPriority="high"
              draggable={false}
              className="ed-logo h-auto w-full max-w-[620px]"
            />
            <span className="mt-8 block text-[clamp(0.8rem,1.6vw,1rem)] font-semibold uppercase tracking-[0.42em]">
              Lunar Alignment System
            </span>
          </h1>
          <div className="mt-10 h-px w-10 bg-black" aria-hidden="true" />
          <p className="ed-label mt-8 leading-[2.1] text-black/65">
            <span className="block">Eight Phases</span>
            <span className="block">Twelve Signs</span>
            <span className="block">Ninety-Six Signatures</span>
          </p>
          <p className="mt-10 max-w-[44ch] text-[1.0625rem] font-light leading-relaxed text-black/70">
            Track intention, energy and momentum through the Moon's cycles — with books, programs, tools and
            music built on one living clock.
          </p>
        </Reveal>

        <Reveal immediate delay={0.15} className="lg:col-span-6">
          <p className="ed-label mb-6 flex items-center justify-between text-black/45">
            <span>The Moon Now</span>
            <span className="inline-flex items-center gap-2">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-black opacity-40 motion-safe:animate-ping" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-black" />
              </span>
              Live
            </span>
          </p>
          {moon ? (
            <>
              <MoonDial moon={moon} />
              <div className="mt-8">
                <MoonReadout moon={moon} now={now} />
              </div>
            </>
          ) : (
            <div className="aspect-square w-full max-w-[460px] rounded-full border border-black/20" aria-hidden="true" />
          )}
        </Reveal>
      </div>
    </section>
  );
}
