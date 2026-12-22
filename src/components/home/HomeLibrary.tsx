import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { LIBRARY_SHELVES, LIBRARY_WORKS } from "@/data/siteMap";
import { Reveal } from "@/components/editorial/Reveal";
import { ED_CONTAINER } from "@/components/site/EdPage";

/** The Library at a glance: each shelf, its count, and its first titles. */
export function HomeLibrary() {
  const shelves = LIBRARY_SHELVES.map((s) => ({
    ...s,
    works: LIBRARY_WORKS.filter((w) => w.shelf === s.key),
  })).filter((s) => s.works.length > 0);

  return (
    <section aria-labelledby="home-library" className="bg-white">
      <div className={`${ED_CONTAINER} py-24 md:py-32`}>
        <Reveal className="grid gap-8 border-b border-black pb-10 md:grid-cols-12 md:items-end md:pb-14">
          <div className="md:col-span-8">
            <p className="ed-label text-black/45">05 — Library</p>
            <h2 id="home-library" className="ed-display mt-5 text-[clamp(2.25rem,6vw,5rem)] tracking-[-0.02em]">
              The Catalogue
            </h2>
          </div>
          <div className="md:col-span-4 md:text-right">
            <Link to="/library" className="ed-label ed-link inline-flex items-center gap-2">
              All {LIBRARY_WORKS.length} works <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {shelves.map((shelf, i) => (
            <Reveal key={shelf.key} delay={(i % 3) * 0.06} className="border-b border-black/15 py-8">
              <Link to={`/library#${shelf.key}`} className="group block">
                <span className="flex items-baseline justify-between">
                  <span className="ed-label">{shelf.title}</span>
                  <span className="ed-label text-black/40">{String(shelf.works.length).padStart(2, "0")}</span>
                </span>
                <span className="mt-3 block text-[0.875rem] font-light leading-relaxed text-black/55">{shelf.line}</span>
                <ul className="mt-5 space-y-1.5">
                  {shelf.works.slice(0, 3).map((w) => (
                    <li key={w.slug} className="text-[1rem] leading-snug group-hover:underline group-hover:underline-offset-4">
                      {w.title}
                    </li>
                  ))}
                </ul>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
