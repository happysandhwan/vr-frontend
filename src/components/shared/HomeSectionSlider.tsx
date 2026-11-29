"use client";

import {
  Children,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type HomeSectionSliderProps = {
  children: ReactNode;
  label: string;
  className?: string;
};

export function HomeSectionSlider({
  children,
  label,
  className,
}: HomeSectionSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const trackId = useId();
  const slideCount = Children.count(children);
  const [canScroll, setCanScroll] = useState({
    previous: false,
    next: false,
  });

  const updateScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    setCanScroll({
      previous: track.scrollLeft > 1,
      next: track.scrollLeft + track.clientWidth < track.scrollWidth - 1,
    });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    track.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(updateScrollState);
    observer?.observe(track);
    Array.from(track.children).forEach((slide) => observer?.observe(slide));
    updateScrollState();

    return () => {
      track.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      observer?.disconnect();
    };
  }, [slideCount, updateScrollState]);

  function scrollBySlide(direction: -1 | 1) {
    const track = trackRef.current;
    const firstSlide = track?.firstElementChild;
    if (!track || !firstSlide) return;

    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";

    track.scrollBy({
      left: direction * (firstSlide.getBoundingClientRect().width + gap),
      behavior,
    });
  }

  const sliderClassName = [
    "home-section-slider",
    className,
    slideCount <= 1 ? "home-section-slider--static" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={sliderClassName}>
      {slideCount > 1 ? (
        <div
          className="home-section-slider__controls"
          role="group"
          aria-label={`${label} slider controls`}
        >
          <button
            type="button"
            className="home-section-slider__arrow"
            aria-label={`Previous ${label}`}
            aria-controls={trackId}
            disabled={!canScroll.previous}
            onClick={() => scrollBySlide(-1)}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="home-section-slider__arrow"
            aria-label={`Next ${label}`}
            aria-controls={trackId}
            disabled={!canScroll.next}
            onClick={() => scrollBySlide(1)}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      ) : null}
      <div
        id={trackId}
        ref={trackRef}
        className="home-section-slider__track"
        role="region"
        aria-label={label}
        aria-roledescription="carousel"
        tabIndex={0}
      >
        {Children.map(children, (child, index) => (
          <div className="home-section-slider__slide" key={index}>
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}
