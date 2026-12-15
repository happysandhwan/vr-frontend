"use client";

import { useEffect } from "react";

/** Extra scroll past the header's bottom edge before the docked bar slides in. */
const DOCK_OFFSET = 24;

/**
 * Docking header (all screen sizes): at the top of the page the header
 * scrolls away with the content. Once it has fully left the viewport it docks
 * to the top and slides in; scrolling back to its original spot undocks it.
 * Exposed as html[data-vt-head] = "top" | "docked" for the CSS in header.css.
 */
function useHeaderDockState() {
  useEffect(() => {
    const root = document.documentElement;
    let naturalTop = 0;
    let naturalBottom = 0;
    let frame = 0;

    const getHeader = () =>
      document.querySelector<HTMLElement>(".header:not(.vt-header-skeleton)");

    const update = () => {
      frame = 0;
      const header = getHeader();
      if (!header) return;
      const y = window.scrollY;
      const docked = root.dataset.vtHead === "docked";

      if (!docked) {
        // Measure in normal flow only; once docked the header sits at top: 0.
        const rect = header.getBoundingClientRect();
        naturalTop = rect.top + y;
        naturalBottom = rect.bottom + y;
        if (y > naturalBottom + DOCK_OFFSET) root.dataset.vtHead = "docked";
        else root.dataset.vtHead = "top";
        return;
      }

      // Undock only where the docked and in-flow positions coincide, so the
      // switch back is seamless.
      if (y <= naturalTop) root.dataset.vtHead = "top";
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      delete root.dataset.vtHead;
      onScroll();
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      delete root.dataset.vtHead;
    };
  }, []);
}

export function MobileAppChrome() {
  useHeaderDockState();
  return null;
}
