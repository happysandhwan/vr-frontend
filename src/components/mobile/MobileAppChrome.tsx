"use client";

import { useEffect } from "react";

/** Below this scroll position the header always stays visible. */
const SCROLL_THRESHOLD = 140;
/** Ignore tiny scroll jitter (trackpads, momentum) before switching state. */
const SCROLL_DELTA = 8;

/**
 * Header hide-on-scroll (all screen sizes): scrolling down slides the header
 * away, scrolling up brings it back. Exposed as html[data-vt-scroll] =
 * "top" | "down" | "up" for the CSS in header.css. The header stays put while
 * search is open/focused or anything inside it has keyboard focus.
 */
function useHeaderScrollState() {
  useEffect(() => {
    const root = document.documentElement;
    let lastY = window.scrollY;
    let frame = 0;

    const headerBusy = () => {
      const header = document.querySelector<HTMLElement>(".header:not(.vt-header-skeleton)");
      if (!header) return false;
      return Boolean(
        header.querySelector(".header-search.is-open, .mobile-nav-overlay.is-open") ||
          header.contains(document.activeElement)
      );
    };

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;

      if (y < SCROLL_THRESHOLD || headerBusy()) {
        root.dataset.vtScroll = "top";
        lastY = y;
        return;
      }
      if (Math.abs(delta) < SCROLL_DELTA) return;

      root.dataset.vtScroll = delta > 0 ? "down" : "up";
      lastY = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      delete root.dataset.vtScroll;
    };
  }, []);
}

export function MobileAppChrome() {
  useHeaderScrollState();
  return null;
}
