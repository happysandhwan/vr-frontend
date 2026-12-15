"use client";

import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { useHydrated } from "@/components/mobile/useHydrated";
import { Grid2X2, Leaf, Star, X } from "lucide-react";
import {
  RATING_FILTER_OPTIONS,
  type StoreFilterState,
} from "@/components/shop/StoreFiltersSidebar";
import { DISCOUNT_FILTER_OPTIONS } from "@/utils/shopFilterUrl";

type MobileFilterSheetProps = {
  open: boolean;
  onClose: () => void;
  value: StoreFilterState;
  priceBounds: { min: number; max: number };
  onApply: (next: Pick<StoreFilterState, "minPrice" | "maxPrice" | "minRating" | "minDiscount">) => void;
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

type Draft = {
  minPrice: string;
  maxPrice: string;
  minRating: number | null;
  minDiscount: number | null;
};

function toDraft(value: StoreFilterState, bounds: { min: number; max: number }): Draft {
  return {
    minPrice: value.minPrice > bounds.min ? String(value.minPrice) : "",
    maxPrice: value.maxPrice < bounds.max ? String(value.maxPrice) : "",
    minRating: value.minRating,
    minDiscount: value.minDiscount,
  };
}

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
 * Bottom sheet for the existing catalog filters (price, rating, discount).
 * It only edits a draft and hands the result to the catalog's own filter
 * state on Apply, so URL sync and fetching stay exactly as before.
 */
export function MobileFilterSheet({
  open,
  onClose,
  value,
  priceBounds,
  onApply,
  categories = [],
  activeCategorySlug = "",
  allCategoriesActive = false,
}: MobileFilterSheetProps) {
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<{ startY: number; dy: number } | null>(null);
  const [draft, setDraft] = useState<Draft>(() => toDraft(value, priceBounds));
  const mounted = useHydrated();
  const [dragOffset, setDragOffset] = useState(0);

  // Fresh draft each time the sheet opens (state adjusted during render,
  // not in an effect, so there is no extra render pass).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(toDraft(value, priceBounds));
  }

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

  const apply = () => {
    const min = Number(draft.minPrice);
    const max = Number(draft.maxPrice);
    let minPrice = draft.minPrice && Number.isFinite(min) ? Math.max(priceBounds.min, min) : priceBounds.min;
    let maxPrice = draft.maxPrice && Number.isFinite(max) ? Math.min(priceBounds.max, max) : priceBounds.max;
    if (minPrice > maxPrice) [minPrice, maxPrice] = [maxPrice, minPrice];
    onApply({ minPrice, maxPrice, minRating: draft.minRating, minDiscount: draft.minDiscount });
    onClose();
  };

  const clear = () =>
    setDraft({ minPrice: "", maxPrice: "", minRating: null, minDiscount: null });

  if (!mounted) return null;

  return createPortal(
    <div className={`vt-sheet${open ? " is-open" : ""}`} aria-hidden={!open}>
      <button
        type="button"
        className="vt-sheet__backdrop"
        aria-label="Close filters"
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
          <h2 id={titleId} className="vt-sheet__title">Filters</h2>
          <button type="button" className="vt-sheet__close" onClick={onClose} aria-label="Close filters" data-autofocus tabIndex={open ? 0 : -1}>
            <X aria-hidden />
          </button>
        </div>

        <div className="vt-sheet__body">
          {categories.length > 0 ? (
            <section className="vt-sheet__group" aria-labelledby={`${titleId}-cats`}>
              <h3 id={`${titleId}-cats`} className="vt-sheet__legend">Categories</h3>
              <nav className="vt-sheet__cats" aria-label="Browse product categories">
                <Link
                  href="/products"
                  className={`vt-sheet__cat${allCategoriesActive ? " is-active" : ""}`}
                  aria-current={allCategoriesActive ? "page" : undefined}
                  tabIndex={open ? 0 : -1}
                  onClick={onClose}
                >
                  <span className="vt-sheet__cat-icon" aria-hidden>
                    <Grid2X2 />
                  </span>
                  <span className="vt-sheet__cat-label">All Products</span>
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

          <fieldset className="vt-sheet__group">
            <legend>Price (Rs.)</legend>
            <div className="vt-sheet__price">
              <label>
                <span>Min</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={priceBounds.min}
                  placeholder="0"
                  value={draft.minPrice}
                  tabIndex={open ? 0 : -1}
                  onChange={(event) => setDraft((d) => ({ ...d, minPrice: event.target.value }))}
                />
              </label>
              <span className="vt-sheet__dash" aria-hidden>–</span>
              <label>
                <span>Max</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={priceBounds.min}
                  placeholder="Any"
                  value={draft.maxPrice}
                  tabIndex={open ? 0 : -1}
                  onChange={(event) => setDraft((d) => ({ ...d, maxPrice: event.target.value }))}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="vt-sheet__group">
            <legend>Customer rating</legend>
            <div className="vt-sheet__chips">
              {RATING_FILTER_OPTIONS.map((rating) => {
                const active = draft.minRating === rating;
                return (
                  <button
                    key={rating}
                    type="button"
                    className={`vt-sheet__chip${active ? " is-active" : ""}`}
                    aria-pressed={active}
                    tabIndex={open ? 0 : -1}
                    onClick={() => setDraft((d) => ({ ...d, minRating: active ? null : rating }))}
                  >
                    {rating}
                    <Star aria-hidden />
                    &amp; up
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="vt-sheet__group">
            <legend>Discount</legend>
            <div className="vt-sheet__chips">
              {[...DISCOUNT_FILTER_OPTIONS].reverse().map((percent) => {
                const active = draft.minDiscount === percent;
                return (
                  <button
                    key={percent}
                    type="button"
                    className={`vt-sheet__chip${active ? " is-active" : ""}`}
                    aria-pressed={active}
                    tabIndex={open ? 0 : -1}
                    onClick={() => setDraft((d) => ({ ...d, minDiscount: active ? null : percent }))}
                  >
                    {percent}% or more
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="vt-sheet__foot">
          <button type="button" className="vt-sheet__clear" onClick={clear} tabIndex={open ? 0 : -1}>
            Clear all
          </button>
          <button type="button" className="vt-sheet__apply" onClick={apply} tabIndex={open ? 0 : -1}>
            Show results
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
