import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/editorial/Reveal";
import { ED_CONTAINER } from "@/components/site/EdPage";

const STEPS = [
  { n: "01", t: "Your birth moment", d: "Date, time and place." },
  { n: "02", t: "Your chart", d: "Calculated here, from the planets' exact positions." },
  { n: "03", t: "Your song", d: "Key and mode from your Sun, tempo from Sun and Moon, one voice for every planet." },
];

/** Feature band: make a song from your birth chart. */
export function HomeSong() {
  return (
    <section aria-labelledby="home-song" className="bg-black text-white">
      <div className={`${ED_CONTAINER} grid gap-12 py-24 md:grid-cols-12 md:gap-8 md:py-32`}>
        <Reveal className="md:col-span-5">
          <p className="ed-label text-white/50">02 — Sound · New</p>
          <h2 id="home-song" className="ed-display mt-6 text-[clamp(2.25rem,5vw,4rem)] tracking-[-0.02em]">
            Make a song from your birth chart.
          </h2>
          <p className="mt-8 max-w-[44ch] text-[1rem] font-light leading-relaxed text-white/65">
            Every placement becomes an instrument. Hear it in your browser in under a minute, shape the mix, and
            download it — free.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              to="/sound/compose"
              className="ed-label inline-flex items-center gap-2 border border-white bg-white px-6 py-4 text-black transition-colors hover:bg-black hover:text-white"
            >
              Open the Studio <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden="true" />
            </Link>
            <Link to="/quantumelodic" className="ed-label ed-link text-white/70 hover:text-white">
              Or commission the full symphony
            </Link>
          </div>
        </Reveal>

        <ol className="md:col-span-6 md:col-start-7">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 0.08} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-white/25 py-7">
              <span className="ed-label text-white/40">{s.n}</span>
              <span>
                <span className="block text-[1.25rem] font-light">{s.t}</span>
                <span className="mt-2 block text-[0.9375rem] font-light leading-relaxed text-white/55">{s.d}</span>
              </span>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
