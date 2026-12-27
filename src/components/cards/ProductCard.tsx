"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Minus, Plus, ShoppingCart, Star } from "lucide-react";
import { buildProductVariantUrl } from "@/components/product/productVariantUtils";
import { useHydrated } from "@/components/mobile/useHydrated";
import { useAppDispatch, useAppSelector } from "@/services/redux/hooks";
import {
  addWebsiteCartItem,
  fetchWebsiteCart,
  removeWebsiteCartItem,
  updateWebsiteCartItem,
} from "@/services/redux/slices/cartSlice";
import {
  ga4ItemsValue,
  toGa4Item,
  trackEcommerceEvent,
} from "@/lib/analytics";

export interface WebsiteProductCardData {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  /** Offer-configured % (e.g. 50), not (MRP − pay) / MRP. */
  discountPercentage?: number;
  image: string;
  category: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isNew?: boolean;
  isFeatured?: boolean;
  /** Canonical product slug for /product/[slug] */
  slug?: string;
  /** Optional variant slug → ?variant= deep link */
  variantSlug?: string | null;
}

export interface ProductCardProps {
  product?: WebsiteProductCardData;
  id?: string;
  title?: string;
  image?: string | { src?: string };
  price?: string | number;
  originalPrice?: string | number;
  discountPercentage?: number;
  rating?: number;
  description?: string;
  category?: string;
  reviewCount?: number;
  inStock?: boolean;
  isNew?: boolean;
  className?: string;
  href?: string;
  itemListName?: string;
  itemIndex?: number;
}

function resolveCardImage(value: string | { src?: string } | undefined): string {
  const raw = typeof value === "string" ? value : value?.src ?? "";
  return raw.trim() || "";
}

export function ProductCard({
  product,
  id,
  title,
  image,
  price,
  originalPrice,
  discountPercentage: discountPercentageProp,
  rating,
  description,
  category,
  reviewCount,
  inStock,
  isNew,
  className,
  href,
  itemListName,
  itemIndex,
}: ProductCardProps) {
  const dispatch = useAppDispatch();
  const mounted = useHydrated();
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [isUpdatingQty, setIsUpdatingQty] = useState(false);

  const normalizedProduct: WebsiteProductCardData = product
    ? {
        ...product,
        image: resolveCardImage(product.image),
      }
    : {
        id: id ?? "",
        name: title ?? "",
        description: description ?? "",
        price: typeof price === "number" ? price : Number(price ?? 0),
        originalPrice:
          typeof originalPrice === "number"
            ? originalPrice
            : originalPrice !== undefined
              ? Number(originalPrice)
              : undefined,
        discountPercentage: discountPercentageProp,
        image: resolveCardImage(image),
        category: category ?? "",
        rating: rating ?? 0,
        reviewCount: reviewCount ?? 0,
        inStock: inStock ?? true,
        isNew,
      };

  const variationId = Number(normalizedProduct.id);
  // Mobile quantity stepper: mirrors the existing cart line for this variant.
  const cartLine = useAppSelector((state) =>
    state.websiteCart.items.find((item) => item.variationId === variationId),
  );
  const cartQuantity =
    mounted && cartLine ? Number(cartLine.quantity) || 0 : 0;
  const productHref =
    href ??
    (normalizedProduct.slug
      ? buildProductVariantUrl(
          normalizedProduct.slug,
          normalizedProduct.variantSlug &&
            normalizedProduct.variantSlug !== normalizedProduct.slug
            ? normalizedProduct.variantSlug
            : null,
        )
      : undefined);

  const currentPrice = Number(normalizedProduct.price || 0);
  const listPrice = Number(normalizedProduct.originalPrice || 0);
  const hasDiscount = listPrice > currentPrice && currentPrice > 0;
  const configuredDiscount = Number(normalizedProduct.discountPercentage);
  const discountPercentage = hasDiscount
    ? Math.round(
        Number.isFinite(configuredDiscount) && configuredDiscount > 0
          ? configuredDiscount
          : ((listPrice - currentPrice) / listPrice) * 100,
      )
    : 0;

  const priceFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-IN", {
        maximumFractionDigits: 0,
      }),
    [],
  );

  const handleAddToCart = async () => {
    if (!Number.isInteger(variationId) || variationId <= 0 || isAddingToCart) {
      return;
    }

    try {
      setIsAddingToCart(true);
      await dispatch(
        addWebsiteCartItem({ variationId, quantity: 1 }),
      ).unwrap();
      trackCartEvent("add_to_cart", 1);
      void dispatch(fetchWebsiteCart());
    } catch (error) {
      console.error("Failed to add item to cart", error);
    } finally {
      setIsAddingToCart(false);
    }
  };

  const changeQuantity = async (nextQuantity: number) => {
    if (!cartLine || isUpdatingQty) return;
    try {
      setIsUpdatingQty(true);
      if (nextQuantity <= 0) {
        await dispatch(removeWebsiteCartItem(cartLine.id)).unwrap();
        trackCartEvent("remove_from_cart", cartLine.quantity);
      } else {
        await dispatch(
          updateWebsiteCartItem({ cartItemId: cartLine.id, quantity: nextQuantity }),
        ).unwrap();
        const quantityChange = nextQuantity - cartLine.quantity;
        if (quantityChange > 0) {
          trackCartEvent("add_to_cart", quantityChange);
        } else if (quantityChange < 0) {
          trackCartEvent("remove_from_cart", Math.abs(quantityChange));
        }
      }
    } catch (error) {
      console.error("Failed to update cart quantity", error);
    } finally {
      setIsUpdatingQty(false);
    }
  };

  const trackCartEvent = (
    eventName: "add_to_cart" | "remove_from_cart",
    quantity: number,
  ) => {
    const item = toGa4Item({
      id: variationId,
      name: normalizedProduct.name,
      price: currentPrice,
      quantity,
      category: normalizedProduct.category,
    });
    if (!item) return;
    trackEcommerceEvent(eventName, {
      currency: "INR",
      value: ga4ItemsValue([item]),
      items: [item],
    });
  };

  const trackProductSelection = () => {
    if (!Number.isInteger(variationId) || variationId <= 0) return;
    const listName =
      itemListName?.trim() || normalizedProduct.category || "Product listing";
    const item = toGa4Item({
      id: variationId,
      name: normalizedProduct.name,
      price: currentPrice,
      quantity: 1,
      category: normalizedProduct.category,
      listName,
      index: itemIndex,
    });
    if (!item) return;
    trackEcommerceEvent("select_item", {
      item_list_name: listName,
      items: [item],
    });
  };

  const imageElement = normalizedProduct.image ? (
    <Image
      src={imageFailed ? "/next.svg" : normalizedProduct.image}
      alt={normalizedProduct.name}
      fill
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
      className="product-image"
      onError={() => setImageFailed(true)}
    />
  ) : (
    <div className="product-image product-image--placeholder" aria-hidden />
  );

  return (
    <article className={`product-card ${className || ""}`.trim()}>
      <div className="image-container">
        {productHref ? (
          <Link
            href={productHref}
            aria-label={normalizedProduct.name}
            onClick={trackProductSelection}
          >
            {imageElement}
          </Link>
        ) : (
          imageElement
        )}

        <div className="badges">
          {hasDiscount ? (
            <span className="badge badge--sale">
              <span className="badge__value">{discountPercentage}%</span>
              <span className="badge__label">OFF</span>
            </span>
          ) : null}
        </div>

        <div
          className={`add-to-cart-container${cartQuantity > 0 ? " is-in-cart" : ""}`}
        >
          {cartQuantity > 0 ? (
            <div
              className={`vt-qty${isUpdatingQty ? " is-busy" : ""}`}
              role="group"
              aria-label={`${normalizedProduct.name} quantity in cart`}
            >
              <button
                type="button"
                className="vt-qty__btn"
                onClick={() => void changeQuantity(cartQuantity - 1)}
                disabled={isUpdatingQty}
                aria-label={cartQuantity === 1 ? "Remove from cart" : "Decrease quantity"}
              >
                <Minus aria-hidden />
              </button>
              <span className="vt-qty__value" aria-live="polite" key={cartQuantity}>
                {cartQuantity}
              </span>
              <button
                type="button"
                className="vt-qty__btn"
                onClick={() => void changeQuantity(cartQuantity + 1)}
                disabled={isUpdatingQty || !normalizedProduct.inStock}
                aria-label="Increase quantity"
              >
                <Plus aria-hidden />
              </button>
            </div>
          ) : null}
          <button
            type="button"
            className="add-to-cart-btn"
            onClick={() => void handleAddToCart()}
            disabled={!normalizedProduct.inStock || isAddingToCart}
            aria-label={isAddingToCart ? "Adding to cart" : "Add to cart"}
          >
            <ShoppingCart />
            <span className="add-to-cart-btn__label--full">
              {isAddingToCart ? "Adding..." : "Add to Cart"}
            </span>
            <span className="add-to-cart-btn__label--short">
              {isAddingToCart ? "…" : "Add"}
            </span>
          </button>
        </div>
      </div>

      <div className="content">
        {normalizedProduct.category ? (
          <div className="category">{normalizedProduct.category}</div>
        ) : null}
        <h3 className="product-name">
          {productHref ? (
            <Link href={productHref} onClick={trackProductSelection}>
              {normalizedProduct.name}
            </Link>
          ) : (
            normalizedProduct.name
          )}
        </h3>

        <div className="rating">
          {[...Array(5)].map((_, index) => (
            <Star
              key={index}
              className={`star ${
                index < Math.floor(normalizedProduct.rating) ? "filled" : "empty"
              }`}
            />
          ))}
          <span className="review-count">({normalizedProduct.reviewCount})</span>
        </div>

        <div className="price-section">
          <div className="prices">
            <span className="current-price">
              Rs. {priceFormatter.format(currentPrice)}
            </span>
            {hasDiscount ? (
              <span className="original-price">
                Rs. {priceFormatter.format(listPrice)}
              </span>
            ) : null}
          </div>
          <div
            className={`stock-status ${
              normalizedProduct.inStock ? "in-stock" : "out-of-stock"
            }`}
          >
            {normalizedProduct.inStock ? "In Stock" : "Out of Stock"}
          </div>
        </div>
      </div>
    </article>
  );
}
