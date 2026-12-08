import { Link } from "react-router-dom";
import mark from "@/assets/moontuner-mark.jpeg";
import { MoonGlyph } from "@/components/editorial/MoonGlyph";
import { formatCountdown, useLiveMoon } from "@/components/editorial/useLiveMoon";
import { CONTACT_EMAIL, LEGAL_LINKS, ROOMS } from "@/data/siteMap";
import { SiteLink } from "./SiteLink";
import "@/components/editorial/editorial.css";

/** Site footer — on every page: the live Moon, the full site map, the fine print. */
export function SiteFooter() {
  const moon = useLiveMoon();
  const year = new Date().getFullYear();

  return (
    <footer className="ed site-footer border-t border-black bg-white text-black">
      {/* Live Moon readout */}
      {moon && (
        <div className="border-b border-black">
          <div className="mx-auto grid max-w-[1440px] items-center gap-6 px-5 py-8 sm:px-8 md:grid-cols-12 lg:px-12">
            <Link to={moon.href} className="group flex items-center gap-5 md:col-span-5">
              <MoonGlyph illumination={moon.illumination} waxing={moon.waxing} size={44} stroke={2} />
              <span>
                <span className="ed-label block text-black/40">The Moon now</span>
                <span className="mt-1.5 block text-[1.25rem] font-light leading-tight tracking-[-0.01em] group-hover:underline group-hover:underline-offset-4">
                  {moon.phaseName} in {moon.signName}
                </span>
              </span>
            </Link>
            <dl className="ed-label grid grid-cols-3 gap-4 text-black md:col-span-7">
              <div>
                <dt className="text-black/40">Position</dt>
                <dd className="mt-1.5">
                  {moon.signName} {moon.degree}
                </dd>
              </div>
              <div>
                <dt className="text-black/40">Illumination</dt>
                <dd className="mt-1.5">{Math.round(moon.illumination * 100)}%</dd>
              </div>
              <div>
                <dt className="text-black/40">{moon.nextPhaseName}</dt>
                <dd className="mt-1.5">in {formatCountdown(moon.nextPhaseInMs)}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* Site map */}
      <nav aria-label="Site map" className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 sm:grid-cols-2 sm:px-8 md:py-16 lg:grid-cols-5 lg:px-12">
        {ROOMS.map((room) => (
          <div key={room.key}>
            <Link to={room.href} className="ed-label ed-link text-black">
              {room.n} — {room.label}
            </Link>
            <ul className="mt-5 space-y-2.5">
              {room.sections
                .flatMap((s) => s.entries)
                .slice(0, 7)
                .map((e) => (
                  <li key={e.href}>
                    <SiteLink href={e.href} className="text-[0.875rem] font-light text-black/65 transition-colors hover:text-black">
                      {e.label}
                    </SiteLink>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Fine print */}
      <div className="border-t border-black/15">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <div className="flex items-center gap-4">
            <img src={mark} alt="" width={1377} height={1507} loading="lazy" className="ed-logo h-9 w-auto" draggable={false} />
            <p className="ed-label text-black/55">© {year} Moontuner · Est. MMXIV</p>
          </div>
          <ul className="ed-label flex flex-wrap items-center gap-x-7 gap-y-3 text-black/70">
            <li>
              <Link to="/start" className="ed-link">Start Here</Link>
            </li>
            <li>
              <Link to="/about" className="ed-link">About</Link>
            </li>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className="ed-link">Contact</a>
            </li>
            {LEGAL_LINKS.map((l) => (
              <li key={l.href}>
                <Link to={l.href} className="ed-link">{l.label}</Link>
              </li>
            ))}
            <li>
              <a href="https://moontuner.ghost.io" className="ed-link">Blog</a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
