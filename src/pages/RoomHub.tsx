import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { EdPage, Breadcrumbs, PageHead, ED_CONTAINER } from "@/components/site/EdPage";
import { SiteLink } from "@/components/site/SiteLink";
import { StatusTag } from "@/components/site/StatusTag";
import { Reveal } from "@/components/editorial/Reveal";
import { useLiveMoon } from "@/components/editorial/useLiveMoon";
import { MoonDial, MoonReadout } from "@/components/home/MoonDial";
import { ROOMS, roomByKey, type RoomKey } from "@/data/siteMap";

/**
 * Hub page for a room: breadcrumb, heading, then each section (subcategory)
 * as a grid of entry tiles, then a strip to the other rooms.
 */
export default function RoomHub({ room: key }: { room: RoomKey }) {
  const room = roomByKey(key);

  return (
    <EdPage>
      <SEOHead
        title={`${room.label} — Moontuner`}
        description={room.line}
        canonical={room.href}
      />
      <div className={ED_CONTAINER}>
        <div className="pt-8">
          <Breadcrumbs trail={[{ label: room.label }]} />
        </div>
        <PageHead eyebrow={`${room.n} — ${room.verb}`} title={room.label} line={room.line} />
      </div>

      <RoomFeature room={key} />

      <div className={`${ED_CONTAINER} pb-24 md:pb-32`}>
        {room.sections.map((section) => (
          <section key={section.key} aria-labelledby={`sec-${section.key}`} className="pt-16 md:pt-20">
            <Reveal className="flex items-baseline justify-between border-b border-black pb-4">
              <h2 id={`sec-${section.key}`} className="ed-label text-[0.6875rem] tracking-[0.24em]">
                {section.title}
              </h2>
              <span className="ed-label text-black/40">{String(section.entries.length).padStart(2, "0")}</span>
            </Reveal>
            <ul className="grid gap-px bg-black/15 sm:grid-cols-2 lg:grid-cols-3">
              {section.entries.map((e, i) => (
                <Reveal as="li" key={e.href} delay={(i % 3) * 0.05} className="flex bg-white">
                  <SiteLink
                    href={e.href}
                    className="group flex w-full flex-col justify-between gap-10 p-7 transition-colors duration-300 hover:bg-black hover:text-white focus-visible:bg-black focus-visible:text-white focus-visible:outline-none lg:p-8"
                  >
                    <span className="flex items-start justify-between gap-4">
                      <span className="text-[1.375rem] font-light leading-tight tracking-[-0.01em]">{e.label}</span>
                      <StatusTag status={e.status} className="mt-1.5" />
                    </span>
                    <span className="flex items-end justify-between gap-6">
                      <span className="max-w-[36ch] text-[0.875rem] font-light leading-relaxed opacity-65">{e.line}</span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        strokeWidth={1.25}
                        aria-hidden="true"
                      />
                    </span>
                  </SiteLink>
                </Reveal>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <OtherRooms current={key} />
    </EdPage>
  );
}

function RoomFeature({ room }: { room: RoomKey }): ReactNode {
  const moon = useLiveMoon();

  if (room === "sky" && moon) {
    return (
      <div className={`${ED_CONTAINER} grid items-center gap-12 border-b border-black py-14 lg:grid-cols-12`}>
        <div className="lg:col-span-5">
          <MoonDial moon={moon} />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="ed-label text-black/45">Overhead now</p>
          <p className="ed-display mt-4 text-[clamp(2rem,4vw,3.25rem)] tracking-[-0.02em]">
            {moon.phaseName} in {moon.signName}
          </p>
          <div className="mt-10">
            <MoonReadout moon={moon} now={new Date()} />
          </div>
          <Link to={moon.href} className="ed-label ed-link mt-8 inline-flex items-center gap-2">
            Read signature {moon.signature} of 96 <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  if (room === "sound") {
    return (
      <div className="bg-black text-white">
        <div className={`${ED_CONTAINER} grid gap-8 py-14 md:grid-cols-12 md:items-center`}>
          <div className="md:col-span-8">
            <p className="ed-label text-white/50">New · Free</p>
            <p className="ed-display mt-4 text-[clamp(1.75rem,3.6vw,2.75rem)] tracking-[-0.02em]">
              Make a song from your birth chart, right here.
            </p>
          </div>
          <div className="md:col-span-4 md:text-right">
            <Link
              to="/sound/compose"
              className="ed-label inline-flex items-center gap-2 border border-white bg-white px-6 py-4 text-black transition-colors hover:bg-black hover:text-white"
            >
              Open the Studio <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export function OtherRooms({ current }: { current?: RoomKey }) {
  const others = ROOMS.filter((r) => r.key !== current);
  return (
    <nav aria-label="Other rooms" className="border-t border-black">
      <ul className="grid sm:grid-cols-2 lg:grid-cols-4">
        {others.map((r) => (
          <li key={r.key} className="border-b border-black/15 sm:border-r last:border-r-0">
            <Link
              to={r.href}
              className="group flex h-full flex-col justify-between gap-8 p-8 transition-colors duration-300 hover:bg-black hover:text-white lg:p-10"
            >
              <span className="ed-label opacity-50">
                {r.n} — {r.verb}
              </span>
              <span className="flex items-end justify-between">
                <span className="text-[1.75rem] font-light tracking-[-0.015em]">{r.label}</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.25} aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
