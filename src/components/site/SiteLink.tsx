import type { ReactNode, MouseEventHandler } from "react";
import { Link } from "react-router-dom";
import { isExternal } from "@/data/siteMap";

interface SiteLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  "aria-current"?: "page" | undefined;
}

/**
 * Router link for in-app routes; a plain anchor for full URLs, mailto:, and
 * the static HTML documents in /public (the Rites), which the router can't serve.
 */
export function SiteLink({ href, className, children, onClick, ...rest }: SiteLinkProps) {
  if (isExternal(href)) {
    return (
      <a href={href} className={className} onClick={onClick} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={className} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}
