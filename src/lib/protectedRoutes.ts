/**
 * Cart & checkout (the place-order flow). Shared site chrome keeps its
 * original behaviour on these routes: no bottom tab bar, a static
 * announcement bar, and the header menu only when categories are loaded.
 */
const PROTECTED_ROUTE = /^\/(cart|checkout)(\/|$)/;

export function isProtectedRoute(pathname: string | null | undefined): boolean {
  return PROTECTED_ROUTE.test(pathname ?? "");
}
