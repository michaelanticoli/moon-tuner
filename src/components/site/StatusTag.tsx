import type { EntryStatus } from "@/data/siteMap";

const LABEL: Record<EntryStatus, string> = {
  live: "Live",
  new: "New",
  free: "Free",
  forthcoming: "Forthcoming",
  private: "Private",
};

/**
 * Small outlined uppercase marker. It uses currentColor only, so it reads on
 * white grounds and on inverted (black) tiles alike. "New" carries a dot.
 */
export function StatusTag({ status, className = "" }: { status?: EntryStatus; className?: string }) {
  if (!status || status === "live") return null;
  return (
    <span
      className={[
        "ed-label inline-flex items-center gap-1 whitespace-nowrap border border-current px-1.5 py-[3px] text-[0.5625rem] leading-none tracking-[0.18em]",
        status === "new" ? "" : "opacity-60",
        className,
      ].join(" ")}
    >
      {status === "new" && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-current" />}
      {LABEL[status]}
    </span>
  );
}
