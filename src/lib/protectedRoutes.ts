/**
 * Cart & checkout (the place-order flow). The header keeps its original
 * rule here (menu only when categories are loaded); the bottom tab bar
 * highlights its Cart tab on these routes.
 */
const PROTECTED_ROUTE = /^\/(cart|checkout)(\/|$)/;

export function isProtectedRoute(pathname: string | null | undefined): boolean {
  return PROTECTED_ROUTE.test(pathname ?? "");
}
