"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { isProtectedRoute } from "@/lib/protectedRoutes";

/** Existing announcement copy. Add entries here to rotate more messages. */
const MESSAGES = ["Everyday essentials, rooted in tradition."];

/** Cart and checkout keep the original static bar, untouched. */

const CRUISE_SPEED = 36; // px per second, leftwards
const EASE_RATE = 3.2; // how quickly speed eases toward its target (per second)

function StaticAnnouncementBar() {
  return (
    <div className="announcement-bar" role="region" aria-label="Announcement">
      <div className="container">
        <div className="announcement-bar-content">
          <p className="announcement-bar-message">
            Everyday essentials, rooted in tradition.
          </p>
        </div>
      </div>
    </div>
  );
}

/** Eight-petal rangoli rosette used as the separator between messages. */
function Rosette() {
  return (
    <svg
      className="vt-announce__rosette"
      viewBox="-12 -12 24 24"
      width="14"
      height="14"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="currentColor">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <ellipse
            key={angle}
            cy="-5.4"
            rx="2.5"
            ry="5.6"
            transform={`rotate(${angle})`}
            opacity={angle % 90 === 0 ? 1 : 0.5}
          />
        ))}
      </g>
      <circle r="2.6" className="vt-announce__rosette-core" />
      <circle r="1.2" fill="currentColor" />
    </svg>
  );
}

function MessageGroup({ hidden }: { hidden?: boolean }) {
  return (
    <div className="vt-announce__group" aria-hidden={hidden || undefined}>
      {MESSAGES.map((message) => (
        <span className="vt-announce__item" key={message}>
          <span className="vt-announce__text">{message}</span>
          <span className="vt-announce__sep">
            <Rosette />
          </span>
        </span>
      ))}
    </div>
  );
}

function MarqueeAnnouncementBar() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(8);
  const [paused, setPaused] = useState(false);

  // Live animation state, kept out of React to avoid re-renders per frame.
  const motion = useRef({
    x: 0,
    velocity: -CRUISE_SPEED,
    groupWidth: 0,
    hovering: false,
    dragging: false,
    paused: false,
    visible: true,
    reduced: false,
    lastPointerX: 0,
    lastPointerTime: 0,
    dragVelocity: 0,
  });

  useEffect(() => {
    motion.current.paused = paused;
  }, [paused]);

  // Measure one group and duplicate enough copies to always cover the viewport.
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const measure = () => {
      const group = track.firstElementChild as HTMLElement | null;
      if (!group) return;
      const groupWidth = group.getBoundingClientRect().width;
      if (!groupWidth) return;
      motion.current.groupWidth = groupWidth;
      const needed = Math.max(2, Math.ceil(viewport.clientWidth / groupWidth) + 2);
      setCopies((current) => (current === needed ? current : needed));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    if (track.firstElementChild) observer.observe(track.firstElementChild);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => observer.disconnect();
  }, []);

  // Animation loop: runs only while the bar is on screen and the tab is visible.
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const state = motion.current;
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;

    const render = () => {
      const skew = state.dragging || Math.abs(state.velocity + CRUISE_SPEED) > 4
        ? Math.max(-5, Math.min(5, (state.velocity + CRUISE_SPEED) / -140))
        : 0;
      track.style.transform = `translate3d(${state.x.toFixed(2)}px,0,0) skewX(${skew.toFixed(2)}deg)`;
    };

    const wrap = () => {
      const width = state.groupWidth;
      if (!width) return;
      while (state.x <= -width) state.x += width;
      while (state.x > 0) state.x -= width;
    };

    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;

      if (!state.dragging) {
        const target =
          state.paused || state.hovering || state.reduced ? 0 : -CRUISE_SPEED;
        state.velocity += (target - state.velocity) * (1 - Math.exp(-EASE_RATE * dt));
        state.x += state.velocity * dt;
      }
      wrap();
      render();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame || !state.visible || document.hidden) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const applyReduced = () => {
      state.reduced = reducedQuery.matches;
      if (state.reduced) {
        state.velocity = 0;
        state.x = 0;
        track.style.transform = "";
        stop();
      } else {
        start();
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting;
      if (state.visible && !state.reduced) start();
      else stop();
    });
    io.observe(viewport);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (!state.reduced) start();
    };

    // Hover: ease to a stop, then glide back on leave (mouse only).
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") state.hovering = true;
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType === "mouse") state.hovering = false;
    };

    // Drag / swipe with inertia.
    const onDown = (event: PointerEvent) => {
      if (state.reduced || event.button > 0) return;
      state.dragging = true;
      state.lastPointerX = event.clientX;
      state.lastPointerTime = performance.now();
      state.dragVelocity = 0;
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add("is-dragging");
    };
    const onMove = (event: PointerEvent) => {
      if (!state.dragging) return;
      const now = performance.now();
      const dx = event.clientX - state.lastPointerX;
      const dt = Math.max((now - state.lastPointerTime) / 1000, 0.001);
      state.x += dx;
      state.dragVelocity = state.dragVelocity * 0.6 + (dx / dt) * 0.4;
      state.velocity = state.dragVelocity;
      state.lastPointerX = event.clientX;
      state.lastPointerTime = now;
    };
    const onUp = (event: PointerEvent) => {
      if (!state.dragging) return;
      state.dragging = false;
      state.velocity = Math.max(-1600, Math.min(1600, state.dragVelocity));
      if (viewport.hasPointerCapture(event.pointerId)) {
        viewport.releasePointerCapture(event.pointerId);
      }
      viewport.classList.remove("is-dragging");
    };

    applyReduced();
    reducedQuery.addEventListener("change", applyReduced);
    document.addEventListener("visibilitychange", onVisibility);
    viewport.addEventListener("pointerenter", onEnter);
    viewport.addEventListener("pointerleave", onLeave);
    viewport.addEventListener("pointerdown", onDown);
    viewport.addEventListener("pointermove", onMove);
    viewport.addEventListener("pointerup", onUp);
    viewport.addEventListener("pointercancel", onUp);

    return () => {
      stop();
      io.disconnect();
      reducedQuery.removeEventListener("change", applyReduced);
      document.removeEventListener("visibilitychange", onVisibility);
      viewport.removeEventListener("pointerenter", onEnter);
      viewport.removeEventListener("pointerleave", onLeave);
      viewport.removeEventListener("pointerdown", onDown);
      viewport.removeEventListener("pointermove", onMove);
      viewport.removeEventListener("pointerup", onUp);
      viewport.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const togglePaused = useCallback(() => setPaused((value) => !value), []);

  return (
    <div
      className={`vt-announce${paused ? " is-paused" : ""}`}
      role="region"
      aria-label="Announcement"
    >
      <p className="sr-only">{MESSAGES.join(" ")}</p>
      <div className="vt-announce__viewport" ref={viewportRef} aria-hidden="true">
        <div className="vt-announce__track" ref={trackRef}>
          {Array.from({ length: copies }, (_, index) => (
            <MessageGroup key={index} hidden={index > 0} />
          ))}
        </div>
      </div>
      <button
        type="button"
        className="vt-announce__toggle"
        onClick={togglePaused}
        aria-pressed={paused}
        aria-label={paused ? "Play announcement" : "Pause announcement"}
      >
        {paused ? (
          <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
            <path d="M3.2 1.8v8.4L10 6 3.2 1.8Z" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
            <rect x="2.4" y="1.8" width="2.4" height="8.4" rx="0.8" fill="currentColor" />
            <rect x="7.2" y="1.8" width="2.4" height="8.4" rx="0.8" fill="currentColor" />
          </svg>
        )}
      </button>
    </div>
  );
}

export function AnnouncementBar() {
  const pathname = usePathname() ?? "";
  if (isProtectedRoute(pathname)) return <StaticAnnouncementBar />;
  return <MarqueeAnnouncementBar />;
}
