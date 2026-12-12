"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ShoppingBag } from "lucide-react";
import { useHydrated } from "@/components/mobile/useHydrated";
import { PURCHASE_CARD_SLOT_ID } from "@/components/product/purchaseDockSlot";

type ProductPurchaseDockProps = {
  title: string;
  variantLabel?: string | null;
  image?: string | null;
  price: number;
  mrp?: number | null;
  unitPrice?: string | null;
  inStock: boolean;
  isAdding: boolean;
  addedFlash: boolean;
  onAddToCart: () => void;
};

const formatInr = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Math.round(value * 100) / 100);

/** Scrolls back to the pack-size cards and focuses the selected one. */
function scrollToPackSizes() {
  const picker = document.querySelector<HTMLElement>(".vt-pdp .product-variant-offer-picker");
  if (!picker) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  picker.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  const selected = picker.querySelector<HTMLElement>(".is-selected, button");
  window.setTimeout(() => selected?.focus({ preventScroll: true }), reduce ? 0 : 450);
}

/**
 * Secondary purchase points for long product pages, wired to the same
 * handlers as the main buy box:
 *  - a sticky mini card beside the product description (desktop), and
 *  - a bottom bar that appears once the main Add to Cart has scrolled away.
 */
export function ProductPurchaseDock({
  title,
  variantLabel,
  image,
  price,
  mrp,
  unitPrice,
  inStock,
  isAdding,
  addedFlash,
  onAddToCart,
}: ProductPurchaseDockProps) {
  const hydrated = useHydrated();
  const [barVisible, setBarVisible] = useState(false);

  // Show the bar only after the main action row is above the viewport and
  // while the footer is not on screen. Measured on scroll (rAF-throttled):
  // an IntersectionObserver misses fast jumps (e.g. Home key) that skip the
  // "intersecting" state, which left the bar stuck open.
  useEffect(() => {
    const actionRow = document.querySelector(".vt-pdp .product-action-row");
    if (!actionRow) return;
    const footer = document.querySelector("footer, .footer");
    let frame = 0;

    const measure = () => {
      frame = 0;
      const pastActions = actionRow.getBoundingClientRect().bottom < 0;
      const footerInView = footer
        ? footer.getBoundingClientRect().top < window.innerHeight
        : false;
      const next = pastActions && !footerInView;
      setBarVisible((current) => (current === next ? current : next));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const showMrp = typeof mrp === "number" && mrp > price;
  const addLabel = isAdding ? "Adding…" : addedFlash ? "Added" : inStock ? "Add to Cart" : "Unavailable";
  const slot = hydrated ? document.getElementById(PURCHASE_CARD_SLOT_ID) : null;

  const card = (
    <aside className="vt-buycard" aria-label="Buy this product">
      {image ? (
        <div className="vt-buycard__media">
          <Image src={image} alt="" fill sizes="280px" className="vt-buycard__image" />
        </div>
      ) : null}
      <p className="vt-buycard__name">{title}</p>
      <div className="vt-buycard__price">
        <strong>{formatInr(price)}</strong>
        {showMrp ? <del>{formatInr(mrp as number)}</del> : null}
      </div>
      {variantLabel || unitPrice ? (
        <p className="vt-buycard__meta">
          {[variantLabel, unitPrice].filter(Boolean).join(" · ")}
        </p>
      ) : null}
      <button
        type="button"
        className="vt-buycard__add"
        onClick={onAddToCart}
        disabled={!inStock || isAdding}
      >
        <ShoppingBag size={17} strokeWidth={1.9} aria-hidden="true" />
        {addLabel}
      </button>
      <button type="button" className="vt-buycard__change" onClick={scrollToPackSizes}>
        Change pack size
      </button>
    </aside>
  );

  return (
    <>
      {slot ? createPortal(card, slot) : null}

      <div
        className={`vt-buybar${barVisible ? " is-visible" : ""}`}
        aria-hidden={!barVisible}
        inert={!barVisible}
      >
        <div className="container vt-buybar__inner">
          {image ? (
            <span className="vt-buybar__thumb">
              <Image src={image} alt="" fill sizes="48px" />
            </span>
          ) : null}
          <div className="vt-buybar__info">
            <p className="vt-buybar__name">{title}</p>
            <p className="vt-buybar__price">
              <strong>{formatInr(price)}</strong>
              {showMrp ? <del>{formatInr(mrp as number)}</del> : null}
              {variantLabel ? <span>· {variantLabel}</span> : null}
            </p>
          </div>
          <button
            type="button"
            className="vt-buybar__change"
            onClick={scrollToPackSizes}
          >
            Change pack size
          </button>
          <button
            type="button"
            className="vt-buybar__add"
            onClick={onAddToCart}
            disabled={!inStock || isAdding}
          >
            <ShoppingBag size={17} strokeWidth={1.9} aria-hidden="true" />
            {addLabel}
          </button>
        </div>
      </div>
    </>
  );
}
