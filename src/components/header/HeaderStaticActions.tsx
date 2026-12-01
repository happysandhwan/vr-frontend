"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useAppSelector } from "@/services/redux/hooks";
import { HeaderUser } from "@/components/header/HeaderUser";

export function HeaderStaticActions() {
  const [mounted, setMounted] = useState(false);
  const cartCount = useAppSelector((state) => state.websiteCart.count);

  useEffect(() => {
    setMounted(true);
  }, []);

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
