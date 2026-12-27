"use client";

import { useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { WebsiteCoupon } from "@/services/couponService";
import { addOrUpdateCartItem } from "@/services/cartService";
import { fetchWebsiteCart } from "@/services/redux/slices/cartSlice";
import { useAppDispatch } from "@/services/redux/hooks";
import {
  ga4ItemsValue,
  toGa4Item,
  trackEcommerceEvent,
  type Ga4ItemInput,
} from "@/lib/analytics";

type ProductCouponBannerProps = {
  coupons: WebsiteCoupon[];
  /** Selected product variant id — used to add to cart before applying coupon (TID pattern). */
  variantId?: number | null;
  analyticsItem?: Ga4ItemInput;
};

function CouponBannerCard({
  coupon,
  variantId,
  analyticsItem,
}: {
  coupon: WebsiteCoupon;
  variantId?: number | null;
  analyticsItem?: Ga4ItemInput;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const addInFlightRef = useRef(false);
  const image = coupon.image?.trim();

  if (!image) return null;

  const handleClick = async () => {
    const target = `/cart?coupon=${encodeURIComponent(coupon.couponCode)}`;

    if (variantId) {
      if (addInFlightRef.current) return;
      addInFlightRef.current = true;
      try {
        await addOrUpdateCartItem(variantId, 1);
        const item = analyticsItem
          ? toGa4Item({ ...analyticsItem, quantity: 1 })
          : null;
        if (item) {
          trackEcommerceEvent("add_to_cart", {
            currency: "INR",
            value: ga4ItemsValue([item]),
            items: [item],
          });
        }
        dispatch(fetchWebsiteCart());
      } catch (error) {
        console.error("Unable to add product before applying coupon", error);
      } finally {
        addInFlightRef.current = false;
      }
    }

    router.push(target);
  };

  return (
    <button
      type="button"
      className="product-coupon-banner--image-only"
      onClick={() => void handleClick()}
      aria-label={`Apply coupon ${coupon.couponCode}`}
    >
      <Image
        src={image}
        alt={coupon.couponCode}
        width={1200}
        height={300}
        className="product-coupon-banner__full-image"
        sizes="(max-width: 768px) 100vw, 720px"
        style={{ width: "100%", height: "auto" }}
      />
    </button>
  );
}

export function ProductCouponBanner({
  coupons,
  variantId = null,
  analyticsItem,
}: ProductCouponBannerProps) {
  const withImages = coupons.filter((coupon) => Boolean(coupon.image?.trim()));
  if (!withImages.length) return null;

  return (
    <div className="product-coupon-banner-stack">
      {withImages.map((coupon) => (
        <CouponBannerCard
          key={coupon.id}
          coupon={coupon}
          variantId={variantId}
          analyticsItem={analyticsItem}
        />
      ))}
    </div>
  );
}
