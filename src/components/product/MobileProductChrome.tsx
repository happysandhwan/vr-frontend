"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import { ArrowLeft, ChevronDown, ShoppingBag } from "lucide-react";
import { useAppSelector } from "@/services/redux/hooks";
import { useHydrated } from "@/components/mobile/useHydrated";

/** Floating back / bag controls over the product gallery (phones only, via CSS). */
export function MobileProductTopBar() {
  const router = useRouter();
  const cartCount = useAppSelector((state) => state.websiteCart.count);
  const mounted = useHydrated();

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/products");
  };

  return (
    <div className="vt-pdp-bar">
      <button type="button" className="vt-pdp-bar__btn" onClick={goBack} aria-label="Go back">
        <ArrowLeft aria-hidden />
      </button>
      <Link href="/cart" className="vt-pdp-bar__btn" aria-label={mounted && cartCount ? `Cart, ${cartCount} items` : "Cart"}>
        <ShoppingBag aria-hidden />
        {mounted && cartCount > 0 ? <span className="vt-pdp-bar__badge">{cartCount}</span> : null}
      </Link>
    </div>
  );
}

/**
 * Long product copy: clipped with a soft fade on phones and expandable;
 * fully shown on larger screens (mobile.css only clips below 768px).
 */
export function MobileCollapsible({
  children,
  label = "Read full description",
}: {
  children: ReactNode;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className={`vt-collapse${open ? " is-open" : ""}`}>
      <div className="vt-collapse__body" id={id}>
        {children}
      </div>
      <button
        type="button"
        className="vt-collapse__toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Show less" : label}
        <ChevronDown aria-hidden />
      </button>
    </div>
  );
}
