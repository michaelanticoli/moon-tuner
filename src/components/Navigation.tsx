/**
 * Navigation — kept as the import every page already uses.
 * The header itself (live Moon bar + room menus) lives in
 * src/components/site/SiteHeader.tsx and reads src/data/siteMap.ts.
 */
import { SiteHeader } from "@/components/site/SiteHeader";

export function Navigation() {
  return <SiteHeader />;
}

export default Navigation;
