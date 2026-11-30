"use client";

/**
 * `NEXT_PUBLIC_COMPONENT_ID_VISIBILITY`
 *
 * - `false` / `0` / `off` — hide the FAB and chips (use this in production)
 * - `true` / `1` / `on` — always show
 * - unset — hidden when `NODE_ENV=production`, shown otherwise
 *
 * Next.js inlines `NEXT_PUBLIC_*` at build time, so this must stay a static
 * `process.env.NEXT_PUBLIC_COMPONENT_ID_VISIBILITY` access.
 */
export function isComponentIdVisibilityEnabled(): boolean {
  const flag = process.env.NEXT_PUBLIC_COMPONENT_ID_VISIBILITY;
  if (flag === "false" || flag === "0" || flag === "off") return false;
  if (flag === "true" || flag === "1" || flag === "on") return true;
  return process.env.NODE_ENV !== "production";
}
