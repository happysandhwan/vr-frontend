/** Cart and checkout routes keep the header's fallback drawer disabled if categories are unavailable. */
const PROTECTED_ROUTE = /^\/(cart|checkout)(\/|$)/;

export function isProtectedRoute(pathname: string | null | undefined): boolean {
  return PROTECTED_ROUTE.test(pathname ?? "");
}
