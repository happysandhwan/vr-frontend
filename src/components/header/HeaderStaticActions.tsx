"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useAppSelector } from "@/services/redux/hooks";
import { HeaderUser } from "@/components/header/HeaderUser";
import { useHydrated } from "@/components/mobile/useHydrated";

export function HeaderStaticActions() {
  const mounted = useHydrated();
  const cartCount = useAppSelector((state) => state.websiteCart.count);

  return (
    <>
      <Link href="/cart" className="icon-button" aria-label="Cart">
        <ShoppingCart size={20} />
        {mounted && cartCount > 0 ? (
          <span className="cart-count-badge">{cartCount}</span>
        ) : null}
      </Link>

      <HeaderUser />
    </>
  );
}
