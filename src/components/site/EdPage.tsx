import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import "@/components/editorial/editorial.css";

/**
 * Frame for pages built in the editorial system: white ground, the site
 * header and footer, and main content offset below the fixed header.
 */
export function EdPage({ children }: { children: ReactNode }) {
  // The legacy app's body ground is dark; paint it white while an editorial
  // page is mounted so overscroll never flashes the old theme.
  useEffect(() => {
    const html = document.documentElement;
    const prev = { body: document.body.style.background, html: html.style.background };
    document.body.style.background = "#fff";
    html.style.background = "#fff";
    return () => {
      document.body.style.background = prev.body;
      html.style.background = prev.html;
    };
  }, []);

  return (
    <div className="ed min-h-screen">
      <Navigation />
      <main id="main" className="pt-[var(--site-header-h)]">
        {children}
      </main>
      <Footer />
    </div>
  );
}

export interface Crumb {
  label: string;
  href?: string;
}

/** Home / Room / Page — the last crumb is the current page. */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const all: Crumb[] = [{ label: "Home", href: "/" }, ...trail];
  return (
    <nav aria-label="Breadcrumb" className="ed-label text-black/45">
      <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        {all.map((c, i) => {
          const last = i === all.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-2.5">
              {c.href && !last ? (
                <Link to={c.href} className="ed-link hover:text-black">
                  {c.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={last ? "text-black" : ""}>
                  {c.label}
                </span>
              )}
              {!last && <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Standard room/page heading block used under breadcrumbs. */
export function PageHead({
  eyebrow,
  title,
  line,
  children,
}: {
  eyebrow: string;
  title: string;
  line?: string;
  children?: ReactNode;
}) {
  return (
    <header className="grid gap-8 border-b border-black pb-12 pt-10 md:grid-cols-12 md:pb-16 md:pt-14">
      <div className="md:col-span-8">
        <p className="ed-label text-black/45">{eyebrow}</p>
        <h1 className="ed-display mt-5 text-[clamp(2.5rem,7vw,5.5rem)] tracking-[-0.02em]">{title}</h1>
      </div>
      {(line || children) && (
        <div className="self-end md:col-span-4">
          {line && <p className="max-w-[40ch] text-[1rem] font-light leading-relaxed text-black/65">{line}</p>}
          {children}
        </div>
      )}
    </header>
  );
}

export const ED_CONTAINER = "mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12";
