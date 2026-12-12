"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { House, LayoutGrid, Search, ShoppingBag, UserRound } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/services/redux/hooks";
import { setAuthModalOpen } from "@/services/redux/slices/modalSlice";
import { useUserAuth } from "@/services/useUserAuth";
import { useHydrated } from "./useHydrated";
import { isProtectedRoute } from "@/lib/protectedRoutes";

/** Product pages have their own sticky purchase bar instead of the tab bar. */
const PURCHASE_BAR_ROUTE = /^\/product\//;

const SCROLL_THRESHOLD = 140;

/**
 * Mobile header behaviour: once the page scrolls down, the logo row slides
 * away and only the search bar stays pinned; scrolling up reveals it again.
 * Exposed as html[data-vt-scroll] + --vt-head-hide for the CSS in mobile.css.
 */
function useHeaderScrollState(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    let lastY = window.scrollY;
    let frame = 0;

    const measure = () => {
      const header = document.querySelector<HTMLElement>(".header");
      const search = header?.querySelector<HTMLElement>(".header-search");
      if (!header || !search) return;
      const offset =
        search.getBoundingClientRect().top - header.getBoundingClientRect().top - 8;
      root.style.setProperty("--vt-head-hide", `${Math.max(0, Math.round(offset))}px`);
    };

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const searchFocused = Boolean(
        document.activeElement?.closest?.(".header-search")
      );
      if (y < SCROLL_THRESHOLD || searchFocused) {
        root.dataset.vtScroll = "top";
      } else if (y - lastY > 6) {
        root.dataset.vtScroll = "down";
      } else if (lastY - y > 6) {
        root.dataset.vtScroll = "up";
      }
      if (Math.abs(y - lastY) > 6 || y < SCROLL_THRESHOLD) lastY = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      delete root.dataset.vtScroll;
      root.style.removeProperty("--vt-head-hide");
    };
  }, [enabled]);
}

/** Hide the tab bar while a text field has focus (on-screen keyboard open). */
function useTypingState() {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const isField = (node: EventTarget | null) =>
      node instanceof HTMLElement &&
      (node.matches("input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]), textarea, select") ||
        node.isContentEditable);
    const onFocusIn = (event: FocusEvent) => setTyping(isField(event.target));
    const onFocusOut = () => setTyping(false);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);
  return typing;
}

function MobileBottomNavigation({ pathname }: { pathname: string }) {
  const dispatch = useAppDispatch();
  const cartCount = useAppSelector((state) => state.websiteCart.count);
  const { isAuthenticated } = useUserAuth();
  const mounted = useHydrated();
  const typing = useTypingState();

  const isHome = pathname === "/";
  const isCategories =
    pathname === "/categories" ||
    pathname === "/products" ||
    pathname.startsWith("/category/");
  const isAccount = /^\/(profile|orders|addresses)(\/|$)/.test(pathname);
  const isCart = isProtectedRoute(pathname);

  const focusSearch = () => {
    const input = document.getElementById("header-search-desktop") as HTMLInputElement | null;
    document.documentElement.dataset.vtScroll = "top";
    input?.focus({ preventScroll: true });
    if (window.scrollY > 0) {
      input?.scrollIntoView({ block: "nearest" });
    }
  };

  const openAccount = () => dispatch(setAuthModalOpen(true));
  const showBadge = mounted && cartCount > 0;

  return (
    <nav
      className={`vt-tabbar${typing ? " is-hidden" : ""}`}
      aria-label="App navigation"
    >
      <Link href="/" className={`vt-tabbar__item${isHome ? " is-active" : ""}`} aria-current={isHome ? "page" : undefined}>
        <span className="vt-tabbar__icon"><House aria-hidden /></span>
        <span className="vt-tabbar__label">Home</span>
      </Link>
      <Link href="/categories" className={`vt-tabbar__item${isCategories ? " is-active" : ""}`} aria-current={isCategories ? "page" : undefined}>
        <span className="vt-tabbar__icon"><LayoutGrid aria-hidden /></span>
        <span className="vt-tabbar__label">Categories</span>
      </Link>
      <button type="button" className="vt-tabbar__item" onClick={focusSearch}>
        <span className="vt-tabbar__icon"><Search aria-hidden /></span>
        <span className="vt-tabbar__label">Search</span>
      </button>
      {mounted && isAuthenticated ? (
        <Link href="/profile" className={`vt-tabbar__item${isAccount ? " is-active" : ""}`} aria-current={isAccount ? "page" : undefined}>
          <span className="vt-tabbar__icon"><UserRound aria-hidden /></span>
          <span className="vt-tabbar__label">Account</span>
        </Link>
      ) : (
        <button type="button" className="vt-tabbar__item" onClick={openAccount}>
          <span className="vt-tabbar__icon"><UserRound aria-hidden /></span>
          <span className="vt-tabbar__label">Account</span>
        </button>
      )}
      <Link
        href="/cart"
        className={`vt-tabbar__item${isCart ? " is-active" : ""}`}
        aria-current={isCart ? "page" : undefined}
        aria-label={showBadge ? `Cart, ${cartCount} items` : "Cart"}
      >
        <span className="vt-tabbar__icon">
          <ShoppingBag aria-hidden />
          {showBadge ? (
            <span className="vt-tabbar__badge" key={cartCount}>
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          ) : null}
        </span>
        <span className="vt-tabbar__label" aria-hidden>Cart</span>
      </Link>
    </nav>
  );
}

export function MobileAppChrome() {
  const pathname = usePathname() ?? "";
  useHeaderScrollState(true);

  if (PURCHASE_BAR_ROUTE.test(pathname)) return null;
  return <MobileBottomNavigation pathname={pathname} />;
}
