import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { ROOMS, allEntries, type RoomKey } from "@/data/siteMap";
import { SiteLink } from "@/components/site/SiteLink";
import { StatusTag } from "@/components/site/StatusTag";
import { ED_CONTAINER } from "@/components/site/EdPage";
import { Reveal } from "./Reveal";

type Filter = RoomKey | "all";

/** Index — every page, tool and program on the site, filterable by room. */
export function EdIndex() {
  const entries = useMemo(() => allEntries(), []);
  const [filter, setFilter] = useState<Filter>("all");
  const rows = filter === "all" ? entries : entries.filter((e) => e.room.key === filter);

  return (
    <section id="index" aria-labelledby="ed-index" className="bg-white">
      <div className={`${ED_CONTAINER} py-24 md:py-32`}>
        <Reveal className="grid gap-8 border-b border-black pb-10 md:grid-cols-12 md:items-end md:pb-14">
          <h2 id="ed-index" className="ed-display text-[clamp(2.25rem,6vw,5rem)] tracking-[-0.02em] md:col-span-8">
            Index
          </h2>
          <div className="ed-label flex flex-col gap-1.5 text-black/50 md:col-span-4 md:items-end md:text-right">
            <span>Everything on Moontuner</span>
            <span>
              {entries.length} Entries · {ROOMS.length} Rooms
            </span>
          </div>
        </Reveal>

        <div
          role="group"
          aria-label="Filter the index by room"
          className="flex flex-wrap items-center gap-x-7 gap-y-3 border-b border-black/15 py-5"
        >
          {[{ key: "all" as const, label: "All" }, ...ROOMS.map((r) => ({ key: r.key, label: r.label }))].map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f.key)}
                className={[
                  "ed-label border-b pb-1 transition-colors",
                  active ? "border-black text-black" : "border-transparent text-black/40 hover:text-black",
                ].join(" ")}
              >
                {f.label}
              </button>
            );
          })}
          <span className="ed-label ml-auto text-black/40" aria-live="polite">
            {rows.length} / {entries.length}
          </span>
        </div>

        <div
          className="ed-label hidden grid-cols-12 gap-6 border-b border-black/15 py-4 text-black/40 md:grid"
          aria-hidden="true"
        >
          <span className="col-span-5">Title</span>
          <span className="col-span-2">Room</span>
          <span className="col-span-5 text-right">What it is</span>
        </div>

        <ul aria-label="Index entries">
          {rows.map((e) => (
            <li key={e.href} className="border-b border-black/15">
              <SiteLink
                href={e.href}
                className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 py-5 text-black md:grid-cols-12 md:items-baseline md:gap-6 md:py-6"
              >
                <span className="order-1 flex flex-wrap items-center gap-3 text-[1.0625rem] leading-snug md:col-span-5 md:text-[1.125rem]">
                  <span className="ed-link">{e.label}</span>
                  <StatusTag status={e.status} />
                </span>
                <span className="ed-label order-2 text-black/45 md:col-span-2">
                  {e.room.label} · {e.section.title}
                </span>
                <span className="order-3 col-span-2 flex items-center justify-between gap-4 text-[0.875rem] font-light text-black/60 md:col-span-5 md:justify-end md:text-right">
                  <span>{e.line}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    strokeWidth={1.25}
                    className="h-3.5 w-3.5 shrink-0 text-black transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </span>
              </SiteLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
