import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { ROOMS } from "@/data/siteMap";
import { Reveal } from "@/components/editorial/Reveal";
import { ED_CONTAINER } from "@/components/site/EdPage";

/** The five rooms as an editorial index: number, name, line, what's inside. */
export function HomeRooms() {
  return (
    <section aria-labelledby="home-rooms" className="bg-white">
      <div className={`${ED_CONTAINER} pt-20 md:pt-28`}>
        <Reveal className="flex items-baseline justify-between gap-6 pb-8 md:pb-12">
          <h2 id="home-rooms" className="ed-label text-[0.6875rem] tracking-[0.24em]">
            Five Rooms
          </h2>
          <span className="ed-label text-black/40">Read · Hear · Practice · Time · Study</span>
        </Reveal>
      </div>

      <ul className="border-t border-black">
        {ROOMS.map((room, i) => (
          <Reveal as="li" key={room.key} delay={i * 0.04} className="border-b border-black">
            <Link
              to={room.href}
              className="group block bg-white text-black transition-colors duration-300 hover:bg-black hover:text-white focus-visible:bg-black focus-visible:text-white focus-visible:outline-none"
            >
              <div className={`${ED_CONTAINER} grid items-baseline gap-x-8 gap-y-3 py-8 md:grid-cols-12 md:py-10`}>
                <span className="ed-label opacity-50 md:col-span-1">{room.n}</span>
                <span className="text-[clamp(2rem,4.5vw,3.5rem)] font-light leading-none tracking-[-0.02em] md:col-span-4">
                  {room.label}
                </span>
                <span className="max-w-[44ch] text-[0.9375rem] font-light leading-relaxed opacity-70 md:col-span-4">
                  {room.line}
                </span>
                <span className="ed-label flex items-center justify-between gap-4 opacity-70 md:col-span-3 md:justify-end">
                  <span className="truncate">{room.sections.map((s) => s.title).join(" · ")}</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    strokeWidth={1.25}
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
