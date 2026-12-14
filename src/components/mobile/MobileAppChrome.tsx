"use client";

import { useEffect } from "react";

const SCROLL_THRESHOLD = 140;

/**
 * Mobile header behaviour: once the page scrolls down, the logo row slides
 * away and only the search bar stays pinned; scrolling up reveals it again.
 * Exposed as html[data-vt-scroll] + --vt-head-hide for the CSS in mobile.css.
 */
function useHeaderScrollState() {
  useEffect(() => {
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
  }, []);
}

export function MobileAppChrome() {
  useHeaderScrollState();
  return null;
}
