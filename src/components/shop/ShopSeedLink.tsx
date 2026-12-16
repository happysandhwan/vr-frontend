"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  buildShopHref,
  type ShopFilterSeed,
} from "@/utils/shopFilterUrl";

type ShopSeedLinkProps = {
  href?: string;
  seed?: ShopFilterSeed;
  className?: string;
  children: ReactNode;
};

/** Link to products or a category using URL state. */
export function ShopSeedLink({
  href,
  seed,
  className,
  children,
}: ShopSeedLinkProps) {
  const resolvedHref = seed ? buildShopHref(seed) : href || "/products";

  return (
    <Link href={resolvedHref} className={className}>
      {children}
    </Link>
  );
}
