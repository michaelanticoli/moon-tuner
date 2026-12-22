import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { ROOMS, roomForPath, type RoomKey, type SiteRoom } from "@/data/siteMap";
import mark from "@/assets/moontuner-mark.jpeg";
import { MoonBar } from "./MoonBar";
import { SiteLink } from "./SiteLink";
import { StatusTag } from "./StatusTag";
import "@/components/editorial/editorial.css";

/**
 * Site header — on every page.
 *
 *   [ live Moon bar ...................................................... ]
 *   [ ◐ MOONTUNER     Sky  Sound  Practice  Toolkit  Library    Start Here ]
 *
 * Each room opens a full-width panel listing its sections (subcategories)
 * and entries. Mouse: hover opens after a short intent delay. Touch and
 * keyboard: the room button toggles; Escape closes; focus stays in place.
 */
export function SiteHeader() {
  const { pathname, hash } = useLocation();
  const currentRoom = roomForPath(pathname);
  const [open, setOpen] = useState<RoomKey | null>(null);
  const [drawer, setDrawer] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const hoverTimer = useRef<number>();
  const { user, loading } = useAuth();
  const panelId = useId();

  // Close everything on navigation.
  useEffect(() => {
    setOpen(null);
    setDrawer(false);
  }, [pathname, hash]);

  // Escape and outside clicks close the panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setDrawer(false);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  // Lock page scroll behind the mobile drawer.
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  const hoverOpen = (key: RoomKey | null) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setOpen(key), key ? 90 : 160);
  };

  const signedIn = !loading && !!user;
  const openRoom = ROOMS.find((r) => r.key === open) ?? null;

  return (
    <header
      ref={headerRef}
      className="ed site-header fixed inset-x-0 top-0 z-50"
      onPointerLeave={(e) => e.pointerType === "mouse" && hoverOpen(null)}
    >
      <a
        href="#main"
        className="ed-label sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-[70] focus:bg-white focus:px-4 focus:py-3 focus:text-black"
      >
        Skip to content
      </a>
      <MoonBar />

      <div className="border-b border-black bg-white">
        <nav
          aria-label="Main"
          className="mx-auto flex h-[var(--site-nav-h)] max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12"
        >
          <Link to="/" className="flex shrink-0 items-center gap-3 text-black" aria-label="Moontuner — home">
            <img src={mark} alt="" width={1377} height={1507} className="ed-logo h-7 w-auto" draggable={false} />
            <span className="ed-label text-[0.75rem] tracking-[0.3em]">Moontuner</span>
          </Link>

          {/* Desktop rooms */}
          <ul className="hidden items-stretch gap-1 lg:flex">
            {ROOMS.map((room) => {
              const isOpen = open === room.key;
              const isCurrent = currentRoom?.key === room.key;
              return (
                <li key={room.key} onPointerEnter={(e) => e.pointerType === "mouse" && hoverOpen(room.key)}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : room.key)}
                    className={[
                      "ed-label relative h-[var(--site-nav-h)] px-4 text-[0.6875rem] text-black transition-opacity",
                      open && !isOpen ? "opacity-40" : "opacity-100",
                    ].join(" ")}
                  >
                    {room.label}
                    <span
                      aria-hidden="true"
                      className={[
                        "absolute inset-x-4 bottom-0 h-px bg-black transition-transform duration-300 origin-left",
                        isOpen || isCurrent ? "scale-x-100" : "scale-x-0",
                      ].join(" ")}
                    />
                    {isCurrent && <span className="sr-only"> (current section)</span>}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-5">
            {!loading && !signedIn && (
              <Link to="/auth" className="ed-label ed-link hidden text-[0.6875rem] text-black/60 sm:inline">
                Sign in
              </Link>
            )}
            <Link
              to={signedIn ? "/dashboard" : "/start"}
              className="ed-label hidden border border-black px-4 py-2.5 text-[0.6875rem] text-black transition-colors hover:bg-black hover:text-white sm:inline-block"
            >
              {signedIn ? "Dashboard" : "Start Here"}
            </Link>
            <button
              type="button"
              className="ed-label flex items-center gap-2 text-[0.6875rem] text-black lg:hidden"
              aria-expanded={drawer}
              aria-controls={`${panelId}-drawer`}
              onClick={() => setDrawer((v) => !v)}
            >
              {drawer ? <X className="h-4 w-4" strokeWidth={1.25} /> : <Menu className="h-4 w-4" strokeWidth={1.25} />}
              {drawer ? "Close" : "Menu"}
            </button>
          </div>
        </nav>
      </div>

      {/* Desktop room panel */}
      <div
        id={panelId}
        hidden={!openRoom}
        className="hidden border-b border-black bg-white lg:block"
        onPointerEnter={(e) => e.pointerType === "mouse" && window.clearTimeout(hoverTimer.current)}
      >
        {openRoom && <RoomPanel room={openRoom} pathname={pathname} />}
      </div>

      {/* Mobile drawer */}
      {drawer && (
        <MobileDrawer
          id={`${panelId}-drawer`}
          currentRoom={currentRoom?.key ?? null}
          signedIn={signedIn}
          loading={loading}
          pathname={pathname}
        />
      )}
    </header>
  );
}

function RoomPanel({ room, pathname }: { room: SiteRoom; pathname: string }) {
  return (
    <div className="mx-auto grid max-w-[1440px] grid-cols-12 gap-8 px-12 py-10">
      <div className="col-span-3 border-r border-black/15 pr-8">
        <p className="ed-label text-black/40">
          {room.n} — {room.verb}
        </p>
        <p className="mt-4 text-[1.75rem] font-light leading-tight tracking-[-0.015em]">{room.label}</p>
        <p className="mt-4 text-sm font-light leading-relaxed text-black/60">{room.line}</p>
        <Link to={room.href} className="ed-label ed-link mt-8 inline-flex items-center gap-2 text-black">
          Enter the room <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden="true" />
        </Link>
      </div>
      <div className="col-span-9 grid grid-cols-3 gap-8">
        {room.sections.map((section) => (
          <div key={section.key}>
            <p className="ed-label border-b border-black pb-3 text-black">{section.title}</p>
            <ul>
              {section.entries.map((e) => {
                const active = !e.external && pathname === e.href;
                return (
                  <li key={e.href} className="border-b border-black/10">
                    <SiteLink
                      href={e.href}
                      aria-current={active ? "page" : undefined}
                      className="group block py-3"
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className={["text-[0.9375rem] leading-snug", active ? "underline underline-offset-4" : "group-hover:underline group-hover:underline-offset-4"].join(" ")}>
                          {e.label}
                        </span>
                        <StatusTag status={e.status} />
                      </span>
                      <span className="mt-1 block text-[0.8125rem] font-light leading-snug text-black/50">{e.line}</span>
                    </SiteLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function MobileDrawer({
  id,
  currentRoom,
  signedIn,
  loading,
  pathname,
}: {
  id: string;
  currentRoom: RoomKey | null;
  signedIn: boolean;
  loading: boolean;
  pathname: string;
}) {
  const [expanded, setExpanded] = useState<RoomKey | null>(currentRoom);

  return (
    <div
      id={id}
      className="fixed inset-x-0 bottom-0 top-[var(--site-header-h)] overflow-y-auto overscroll-contain bg-white lg:hidden"
    >
      <ul className="px-5 sm:px-8">
        {ROOMS.map((room) => {
          const isOpen = expanded === room.key;
          return (
            <li key={room.key} className="border-b border-black">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setExpanded(isOpen ? null : room.key)}
                className="flex w-full items-baseline justify-between py-5 text-left"
              >
                <span className="flex items-baseline gap-4">
                  <span className="ed-label w-6 shrink-0 tabular-nums text-black/40">{room.n}</span>
                  <span className="text-[1.5rem] font-light tracking-[-0.01em]">{room.label}</span>
                </span>
                <span className="ed-label text-black/50" aria-hidden="true">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div className="pb-6">
                  <Link to={room.href} className="ed-label ed-link inline-flex items-center gap-2 text-black">
                    Enter the room <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden="true" />
                  </Link>
                  {room.sections.map((section) => (
                    <div key={section.key} className="mt-6">
                      <p className="ed-label text-black/40">{section.title}</p>
                      <ul className="mt-2">
                        {section.entries.map((e) => (
                          <li key={e.href}>
                            <SiteLink
                              href={e.href}
                              aria-current={!e.external && pathname === e.href ? "page" : undefined}
                              className="flex items-center justify-between gap-3 py-2.5 text-[1rem]"
                            >
                              {e.label}
                              <StatusTag status={e.status} />
                            </SiteLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap gap-3 px-5 py-8 sm:px-8">
        <Link to={signedIn ? "/dashboard" : "/start"} className="ed-label border border-black bg-black px-5 py-3 text-white">
          {signedIn ? "Dashboard" : "Start Here"}
        </Link>
        {!loading && !signedIn && (
          <Link to="/auth" className="ed-label border border-black px-5 py-3 text-black">
            Sign in
          </Link>
        )}
      </div>
    </div>
  );
}
