"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Check, Plus, ShoppingCart } from "lucide-react";
import type { WebsiteProductCardData } from "@/components/cards/ProductCard";
import { useAppDispatch } from "@/services/redux/hooks";
import { addWebsiteCartItem } from "@/services/redux/slices/cartSlice";
import {
  ga4ItemsValue,
  toGa4Item,
  trackEcommerceEvent,
} from "@/lib/analytics";

interface FrequentlyBoughtTogetherProps {
  products: WebsiteProductCardData[];
}

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function amount(value: number | undefined): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function FrequentlyBoughtTogether({
  products,
}: FrequentlyBoughtTogetherProps) {
  const dispatch = useAppDispatch();
  const availableIds = useMemo(
    () => products.filter((product) => product.inStock).map((product) => product.id),
    [products],
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(availableIds);
  const [isAdding, setIsAdding] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const selectedProducts = products.filter((product) =>
    selectedIds.includes(product.id),
  );
  const total = selectedProducts.reduce(
    (sum, product) => sum + amount(product.price),
    0,
  );
  const originalTotal = selectedProducts.reduce(
    (sum, product) =>
      sum + Math.max(amount(product.originalPrice), amount(product.price)),
    0,
  );
  const savings = Math.max(0, originalTotal - total);
  const savingsPercentage =
    originalTotal > 0 ? Math.round((savings / originalTotal) * 100) : 0;

  const toggleProduct = (productId: string) => {
    setSelectedIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
    setFeedback(null);
  };

  const addSelectedToCart = async () => {
    if (!selectedProducts.length || isAdding) return;

    setIsAdding(true);
    setFeedback(null);
    let addedCount = 0;

    try {
      for (const product of selectedProducts) {
        const variationId = Number(product.id);
        if (!Number.isInteger(variationId) || variationId <= 0) {
          throw new Error(`Invalid variant for ${product.name}`);
        }

        await dispatch(
          addWebsiteCartItem({ variationId, quantity: 1 }),
        ).unwrap();
        const item = toGa4Item({
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          category: product.category,
        });
        if (item) {
          trackEcommerceEvent("add_to_cart", {
            currency: "INR",
            value: ga4ItemsValue([item]),
            items: [item],
          });
        }
        addedCount += 1;
      }

      setFeedback({
        type: "success",
        message: `${addedCount} ${addedCount === 1 ? "item" : "items"} added to your cart.`,
      });
    } catch (error) {
      const reason =
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "";
      setFeedback({
        type: "error",
        message:
          addedCount > 0
            ? `${addedCount} of ${selectedProducts.length} items were added before the request failed. Check your cart before retrying.`
            : reason || "Could not add the selected items to your cart.",
      });
    } finally {
      setIsAdding(false);
    }
  };

  const countLabel = (count: number) =>
    `${count} ${count === 1 ? "item" : "items"}`;

  return (
    <section
      className="section home-section home-product-section vt-pdp-fbt"
      aria-labelledby="vt-fbt-title"
    >
      <div className="container">
        <div className="vt-fbt">
          <header className="vt-fbt__header">
            <div>
              <p className="vt-fbt__eyebrow">Build your combo</p>
              <h2 className="vt-fbt__title" id="vt-fbt-title">
                Complete your <em>combo</em>
              </h2>
              <p className="vt-fbt__subtitle">
                Tick what you need and add it all to your cart in one tap.
              </p>
            </div>
            {savings > 0 ? (
              <span className="vt-fbt__badge">
                Save {formatCurrency(savings)} together
              </span>
            ) : null}
          </header>

          <div className="vt-fbt__content">
            <ol className="vt-fbt__items">
              {products.map((product, index) => {
                const isSelected = selectedIds.includes(product.id);
                const listPrice = Math.max(
                  amount(product.originalPrice),
                  amount(product.price),
                );
                const itemClass = [
                  "vt-fbt__item",
                  isSelected ? "is-selected" : "",
                  product.inStock ? "" : "is-unavailable",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <li className={itemClass} key={product.id}>
                    {index > 0 ? (
                      <span className="vt-fbt__plus" aria-hidden="true">
                        <Plus size={14} strokeWidth={2.75} />
                      </span>
                    ) : null}
                    <label className="vt-fbt__tile">
                      <input
                        className="vt-fbt__input"
                        type="checkbox"
                        checked={isSelected}
                        disabled={!product.inStock || isAdding}
                        onChange={() => toggleProduct(product.id)}
                        aria-label={`Include ${product.name} in combo`}
                      />
                      <span className="vt-fbt__tick" aria-hidden="true">
                        <Check size={13} strokeWidth={3} />
                      </span>
                      <span className="vt-fbt__media">
                        {product.image ? (
                          <Image
                            src={product.image}
                            alt=""
                            fill
                            sizes="(max-width: 760px) 88px, 220px"
                            className="vt-fbt__image"
                          />
                        ) : null}
                      </span>
                      <span className="vt-fbt__info">
                        <span className="vt-fbt__tag">
                          {index === 0 ? "This item" : product.category || "Add to combo"}
                        </span>
                        <span className="vt-fbt__name">{product.name}</span>
                        <span className="vt-fbt__price">
                          <strong>{formatCurrency(amount(product.price))}</strong>
                          {listPrice > amount(product.price) ? (
                            <del>{formatCurrency(listPrice)}</del>
                          ) : null}
                        </span>
                        {!product.inStock ? (
                          <span className="vt-fbt__stock">Out of stock</span>
                        ) : null}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ol>

            <aside className="vt-fbt__summary" aria-live="polite">
              <div className="vt-fbt__summary-head">
                <p className="vt-fbt__summary-label">Your combo</p>
                <p className="vt-fbt__summary-count">
                  {selectedProducts.length} of {products.length} selected
                </p>
              </div>

              {selectedProducts.length ? (
                <ul className="vt-fbt__stack" aria-hidden="true">
                  {selectedProducts.map((product) => (
                    <li key={product.id}>
                      {product.image ? (
                        <Image src={product.image} alt="" fill sizes="44px" />
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}

              <p className="vt-fbt__summary-total-label">
                Total for {countLabel(selectedProducts.length)}
              </p>
              <div className="vt-fbt__total">
                <strong>{formatCurrency(total)}</strong>
                {originalTotal > total ? (
                  <del>{formatCurrency(originalTotal)}</del>
                ) : null}
              </div>
              {savings > 0 ? (
                <p className="vt-fbt__savings">
                  You save {formatCurrency(savings)} ({savingsPercentage}%) on MRP
                </p>
              ) : (
                <p className="vt-fbt__savings is-muted">
                  Savings reflect current product prices.
                </p>
              )}

              <button
                className="vt-fbt__button"
                type="button"
                onClick={() => void addSelectedToCart()}
                disabled={!selectedProducts.length || isAdding}
              >
                <ShoppingCart size={17} aria-hidden="true" />
                {isAdding
                  ? "Adding to cart…"
                  : selectedProducts.length
                    ? `Add ${countLabel(selectedProducts.length)} to cart`
                    : "Select items to add"}
              </button>
              {feedback ? (
                <p
                  className={`vt-fbt__feedback is-${feedback.type}`}
                  role={feedback.type === "error" ? "alert" : "status"}
                >
                  {feedback.message}
                </p>
              ) : null}
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
