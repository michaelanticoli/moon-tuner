import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { EdPage, Breadcrumbs, PageHead, ED_CONTAINER } from "@/components/site/EdPage";
import { SiteLink } from "@/components/site/SiteLink";
import { StatusTag } from "@/components/site/StatusTag";
import { Reveal } from "@/components/editorial/Reveal";
import { LIBRARY_SHELVES, LIBRARY_WORKS, WORK_STATUS_LABEL, roomByKey } from "@/data/siteMap";
import { OtherRooms } from "./RoomHub";

/** /library — every work on its shelf, filterable by subject, plus reading and foundations. */
export default function Library() {
  const room = roomByKey("library");
  const { hash } = useLocation();
  const subjects = useMemo(
    () => Array.from(new Set(LIBRARY_WORKS.flatMap((w) => w.subjects))).sort(),
    [],
  );
  const [subject, setSubject] = useState<string | null>(null);

  // Shelf links arrive as /library#shelf — scroll there once the page has laid out.
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 60);
    return () => window.clearTimeout(t);
  }, [hash]);

  const works = subject ? LIBRARY_WORKS.filter((w) => w.subjects.includes(subject)) : LIBRARY_WORKS;
  const shelves = LIBRARY_SHELVES.map((s) => ({ ...s, works: works.filter((w) => w.shelf === s.key) })).filter(
    (s) => s.works.length > 0,
  );
  const readSections = room.sections.filter((s) => s.key !== "shelves");

  return (
    <EdPage>
      <SEOHead
        title="Library — Moontuner"
        description="The Moontuner catalogue: PHASECRAFT, the Quantumelodic Meta System and Codex, the Rites, Zodiac Lullabies, The Choreography of Momentum, decks and more."
        canonical="/library"
      />
      <div className={ED_CONTAINER}>
        <div className="pt-8">
          <Breadcrumbs trail={[{ label: "Library" }]} />
        </div>
        <PageHead eyebrow={`${room.n} — ${room.verb}`} title="Library" line={room.line} />

        {/* Subject filter */}
        <div role="group" aria-label="Filter works by subject" className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-black/15 py-5">
          {[null, ...subjects].map((s) => {
            const active = subject === s;
            return (
              <button
                key={s ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => setSubject(s)}
                className={[
                  "ed-label border-b pb-1 transition-colors",
                  active ? "border-black text-black" : "border-transparent text-black/40 hover:text-black",
                ].join(" ")}
              >
                {s ?? "All subjects"}
              </button>
            );
          })}
          <span className="ed-label ml-auto text-black/40" aria-live="polite">
            {works.length} / {LIBRARY_WORKS.length}
          </span>
        </div>

        {/* Shelves */}
        {shelves.map((shelf) => (
          <section key={shelf.key} id={shelf.key} aria-labelledby={`shelf-${shelf.key}`} className="pt-16 md:pt-20">
            <Reveal className="grid gap-4 border-b border-black pb-5 md:grid-cols-12 md:items-baseline">
              <h2 id={`shelf-${shelf.key}`} className="text-[1.75rem] font-light tracking-[-0.015em] md:col-span-5">
                {shelf.title}
              </h2>
              <p className="text-[0.9375rem] font-light text-black/55 md:col-span-6">{shelf.line}</p>
              <span className="ed-label text-black/40 md:col-span-1 md:text-right">
                {String(shelf.works.length).padStart(2, "0")}
              </span>
            </Reveal>
            <ul>
              {shelf.works.map((w) => (
                <li key={w.slug} className="border-b border-black/15">
                  <Link
                    to={`/library/${w.slug}`}
                    className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 py-6 md:grid-cols-12 md:items-baseline md:gap-6"
                  >
                    <span className="order-1 text-[1.125rem] leading-snug md:col-span-5 md:text-[1.25rem]">
                      <span className="ed-link">{w.title}</span>
                    </span>
                    <span className="ed-label order-2 text-right text-black/60 md:order-3 md:col-span-3">
                      {WORK_STATUS_LABEL[w.status]}
                    </span>
                    <span className="ed-label order-3 col-span-2 flex items-center justify-between gap-4 text-black/45 md:order-2 md:col-span-4">
                      {w.format}
                      <ArrowUpRight
                        aria-hidden="true"
                        strokeWidth={1.25}
                        className="h-3.5 w-3.5 shrink-0 text-black transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:hidden"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {/* Read + Foundations */}
        {readSections.map((section) => (
          <section key={section.key} aria-labelledby={`sec-${section.key}`} className="pt-16 md:pt-20">
            <Reveal className="flex items-baseline justify-between border-b border-black pb-4">
              <h2 id={`sec-${section.key}`} className="ed-label text-[0.6875rem] tracking-[0.24em]">
                {section.title}
              </h2>
              <span className="ed-label text-black/40">{String(section.entries.length).padStart(2, "0")}</span>
            </Reveal>
            <ul className="grid gap-px bg-black/15 sm:grid-cols-2 lg:grid-cols-4">
              {section.entries.map((e) => (
                <li key={e.href} className="flex bg-white">
                  <SiteLink
                    href={e.href}
                    className="group flex w-full flex-col justify-between gap-8 p-7 transition-colors duration-300 hover:bg-black hover:text-white"
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span className="text-[1.125rem] font-light leading-tight">{e.label}</span>
                      <StatusTag status={e.status} />
                    </span>
                    <span className="text-[0.8125rem] font-light leading-relaxed opacity-60">{e.line}</span>
                  </SiteLink>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <div className="pb-24 md:pb-32" />
      </div>
      <OtherRooms current="library" />
    </EdPage>
  );
}
