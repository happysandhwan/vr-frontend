"use client";

import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { useHydrated } from "@/components/mobile/useHydrated";
import { ChevronRight, Grid2X2, Leaf, X } from "lucide-react";
import { type StoreFilterState } from "@/components/shop/StoreFiltersSidebar";

type MobileFilterSheetProps = {
  open: boolean;
  onClose: () => void;
  /** Top-level categories shown as a 4-column grid of links at the top of the sheet. */
  categories?: FilterSheetCategory[];
  /** Slug of the category page being viewed ("" on /products). */
  activeCategorySlug?: string;
  /** True when no category is selected ("All products" is active). */
  allCategoriesActive?: boolean;
};

export type FilterSheetCategory = {
  id: number;
  name: string;
  slug: string;
  categoryIcon?: string | null;
};

/** Number of filters (price, rating, discount) currently applied. */
export function countActiveFilters(
  value: StoreFilterState,
  bounds: { min: number; max: number }
) {
  let total = 0;
  if (value.minPrice > bounds.min || value.maxPrice < bounds.max) total += 1;
  if (value.minRating) total += 1;
  if (value.minDiscount) total += 1;
  return total;
}

/**
 * Bottom sheet listing the store categories as a 4-column grid of links
 * (phones). Tapping a category closes the sheet and opens its page.
 */
export function MobileFilterSheet({
  open,
  onClose,
  categories = [],
  activeCategorySlug = "",
  allCategoriesActive = false,
}: MobileFilterSheetProps) {
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<{ startY: number; dy: number } | null>(null);
  const mounted = useHydrated();
  const [dragOffset, setDragOffset] = useState(0);

  // Scroll lock, Escape to close, focus in and back out, simple focus trap.
  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => {
      sheetRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    }, 60);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !sheetRef.current) return;
      const focusable = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        )
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      returnFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  // Drag the handle down to dismiss.
  const onHandleDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = { startY: event.clientY, dy: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onHandleMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dy = Math.max(0, event.clientY - dragRef.current.startY);
    dragRef.current.dy = dy;
    setDragOffset(dy);
  };
  const onHandleUp = () => {
    const dy = dragRef.current?.dy ?? 0;
    dragRef.current = null;
    setDragOffset(0);
    if (dy > 90) onClose();
  };

  if (!mounted) return null;

  return createPortal(
    <div className={`vt-sheet${open ? " is-open" : ""}`} aria-hidden={!open}>
      <button
        type="button"
        className="vt-sheet__backdrop"
        aria-label="Close categories"
        tabIndex={-1}
        onClick={onClose}
      />
      <div
        ref={sheetRef}
        className="vt-sheet__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={dragOffset ? { transform: `translate3d(0, ${dragOffset}px, 0)`, transition: "none" } : undefined}
      >
        <div
          className="vt-sheet__handle"
          onPointerDown={onHandleDown}
          onPointerMove={onHandleMove}
          onPointerUp={onHandleUp}
          onPointerCancel={onHandleUp}
          aria-hidden
        >
          <span />
        </div>
        <div className="vt-sheet__head">
          <div className="vt-sheet__heading">
            <h2 id={titleId} className="vt-sheet__title">Filters</h2>
            <p className="vt-sheet__subtitle">
              Browse all products or choose a category.
            </p>
          </div>
          <button type="button" className="vt-sheet__close" onClick={onClose} aria-label="Close categories" data-autofocus tabIndex={open ? 0 : -1}>
            <X aria-hidden />
          </button>
        </div>

        <div className="vt-sheet__body">
          {categories.length > 0 ? (
            <section className="vt-sheet__group">
              <nav className="vt-sheet__cats" aria-label="Browse product categories">
                <Link
                  href="/products"
                  className={`vt-sheet__cat vt-sheet__cat--all-products${allCategoriesActive ? " is-active" : ""}`}
                  aria-current={allCategoriesActive ? "page" : undefined}
                  tabIndex={open ? 0 : -1}
                  onClick={onClose}
                >
                  <span className="vt-sheet__cat-icon" aria-hidden>
                    <Grid2X2 />
                  </span>
                  <span className="vt-sheet__cat-copy">
                    <span className="vt-sheet__cat-label">All Products</span>
                    <span className="vt-sheet__cat-description">Explore the complete collection</span>
                  </span>
                  <span className="vt-sheet__cat-arrow" aria-hidden>
                    <ChevronRight />
                  </span>
                </Link>
                {categories.map((category) => {
                  const active = category.slug.trim().toLowerCase() === activeCategorySlug;
                  return (
                    <Link
                      key={category.id}
                      href={`/category/${encodeURIComponent(category.slug)}`}
                      className={`vt-sheet__cat${active ? " is-active" : ""}`}
                      aria-current={active ? "page" : undefined}
                      tabIndex={open ? 0 : -1}
                      onClick={onClose}
                    >
                      <span className="vt-sheet__cat-icon" aria-hidden>
                        {category.categoryIcon ? (
                          <Image src={category.categoryIcon} alt="" fill sizes="56px" />
                        ) : (
                          <Leaf />
                        )}
                      </span>
                      <span className="vt-sheet__cat-label">{category.name}</span>
                    </Link>
                  );
                })}
              </nav>
            </section>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
}
