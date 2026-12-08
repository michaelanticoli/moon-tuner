import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { EdPage, Breadcrumbs, ED_CONTAINER } from "@/components/site/EdPage";
import { SiteLink } from "@/components/site/SiteLink";
import { Reveal } from "@/components/editorial/Reveal";
import {
  CONTACT_EMAIL,
  LIBRARY_SHELVES,
  LIBRARY_WORKS,
  WORK_STATUS_LABEL,
  workBySlug,
} from "@/data/siteMap";

/**
 * /library/:slug — one work. Shows only what is known: title, format,
 * status, shelf, subjects, and any parts or links. Works without a public
 * edition offer an enquiry instead of a purchase button.
 */
export default function LibraryWork() {
  const { slug = "" } = useParams();
  const work = workBySlug(slug);
  if (!work) return <Navigate to="/library" replace />;

  const shelf = LIBRARY_SHELVES.find((s) => s.key === work.shelf);
  const siblings = LIBRARY_WORKS.filter((w) => w.shelf === work.shelf && w.slug !== work.slug);
  const enquire =
    work.status === "forthcoming"
      ? { label: "Ask to be told when it's ready", subject: `Notify me: ${work.title}` }
      : work.status === "private"
        ? { label: "Enquire about access", subject: `Access enquiry: ${work.title}` }
        : null;

  return (
    <EdPage>
      <SEOHead
        title={`${work.title} — Moontuner Library`}
        description={work.line ?? `${work.title} — ${work.format}. From the Moontuner Library.`}
        canonical={`/library/${work.slug}`}
      />
      <div className={ED_CONTAINER}>
        <div className="pt-8">
          <Breadcrumbs
            trail={[
              { label: "Library", href: "/library" },
              ...(shelf ? [{ label: shelf.title, href: `/library#${shelf.key}` }] : []),
              { label: work.title },
            ]}
          />
        </div>

        <article className="grid gap-12 border-b border-black pb-20 pt-10 md:grid-cols-12 md:pb-28 md:pt-14">
          <Reveal className="md:col-span-7">
            <p className="ed-label text-black/45">{work.format}</p>
            <h1 className="ed-display mt-5 text-[clamp(2.25rem,6vw,4.75rem)] tracking-[-0.02em]">{work.title}</h1>
            {work.line && (
              <p className="mt-8 max-w-[48ch] text-[1.125rem] font-light leading-relaxed text-black/70">{work.line}</p>
            )}

            {work.parts && (
              <ol className="mt-12 border-t border-black">
                {work.parts.map((p, i) => (
                  <li key={p} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-black/15 py-4">
                    <span className="ed-label text-black/40">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[1rem]">{p}</span>
                  </li>
                ))}
              </ol>
            )}

            <div className="mt-12 flex flex-wrap items-center gap-4">
              {work.link && (
                <SiteLink
                  href={work.link.href}
                  className="ed-label inline-flex items-center gap-2 border border-black bg-black px-6 py-4 text-white transition-colors hover:bg-white hover:text-black"
                >
                  {work.link.label} <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden="true" />
                </SiteLink>
              )}
              {enquire && (
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(enquire.subject)}`}
                  className="ed-label inline-flex items-center gap-2 border border-black px-6 py-4 text-black transition-colors hover:bg-black hover:text-white"
                >
                  {enquire.label}
                </a>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="md:col-span-4 md:col-start-9">
            <dl className="border-t border-black">
              <div className="border-b border-black/15 py-4">
                <dt className="ed-label text-black/40">Status</dt>
                <dd className="mt-1.5 text-[1rem]">{WORK_STATUS_LABEL[work.status]}</dd>
              </div>
              {shelf && (
                <div className="border-b border-black/15 py-4">
                  <dt className="ed-label text-black/40">Shelf</dt>
                  <dd className="mt-1.5 text-[1rem]">
                    <Link to={`/library#${shelf.key}`} className="ed-link">
                      {shelf.title}
                    </Link>
                  </dd>
                </div>
              )}
              <div className="border-b border-black/15 py-4">
                <dt className="ed-label text-black/40">Subjects</dt>
                <dd className="mt-1.5 text-[1rem]">{work.subjects.join(" · ")}</dd>
              </div>
            </dl>
          </Reveal>
        </article>

        {siblings.length > 0 && (
          <section aria-labelledby="also" className="pb-24 pt-16 md:pb-32">
            <h2 id="also" className="ed-label border-b border-black pb-4 text-[0.6875rem] tracking-[0.24em]">
              Also on this shelf
            </h2>
            <ul>
              {siblings.map((w) => (
                <li key={w.slug} className="border-b border-black/15">
                  <Link to={`/library/${w.slug}`} className="group flex items-baseline justify-between gap-6 py-5">
                    <span className="text-[1.0625rem] group-hover:underline group-hover:underline-offset-4">{w.title}</span>
                    <span className="ed-label shrink-0 text-black/45">{w.format}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </EdPage>
  );
}
