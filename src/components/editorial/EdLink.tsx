import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface EdLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

/**
 * Router link for in-site paths; a plain anchor for full URLs (tools hosted
 * on their own domain, e.g. the Lunar Chaperone). React Router's <Link>
 * would treat "https://…" as a relative path, so it can't be used for those.
 */
export function EdLink({ href, className, children }: EdLinkProps) {
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={className}>
      {children}
    </Link>
  );
}
