"use client";

import { Fragment, useMemo, useState } from "react";
import { Plus, ShoppingCart } from "lucide-react";
import {
  ProductCard,
  type WebsiteProductCardData,
} from "@/components/cards/ProductCard";
import { useAppDispatch } from "@/services/redux/hooks";
import { addWebsiteCartItem } from "@/services/redux/slices/cartSlice";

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

  return (
    <section className="section home-section home-product-section vt-pdp-fbt">
      <div className="container">
        <div className="vt-fbt">
          <header className="vt-fbt__header">
            <div>
              <p className="vt-fbt__eyebrow">BUILD YOUR COMBO</p>
              <h2 className="vt-fbt__title">Complete your combo</h2>
              <p className="vt-fbt__subtitle">
                Your pick: {selectedProducts.length}{" "}
                {selectedProducts.length === 1 ? "item" : "items"} at{" "}
                {formatCurrency(total)}
              </p>
            </div>
            <span className="vt-fbt__badge">YOUR COMBO</span>
          </header>

          <div className="vt-fbt__content">
            <div className="vt-fbt__items">
              {products.map((product, index) => {
                const isSelected = selectedIds.includes(product.id);

                return (
                  <Fragment key={product.id}>
                    <div className="vt-fbt__item">
                      <label className="vt-fbt__selection">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          disabled={!product.inStock || isAdding}
                          onChange={() => toggleProduct(product.id)}
                          aria-label={`Include ${product.name} in combo`}
                        />
                        <span>
                          {index === 0 ? "This item" : "Add to combo"}
                        </span>
                      </label>
                      <ProductCard product={product} />
                    </div>
                    {index < products.length - 1 ? (
                      <span className="vt-fbt__plus" aria-hidden="true">
                        <Plus size={20} strokeWidth={2.5} />
                      </span>
                    ) : null}
                  </Fragment>
                );
              })}
            </div>

            <aside className="vt-fbt__summary" aria-live="polite">
              <p className="vt-fbt__summary-label">Your combo</p>
              <p className="vt-fbt__summary-count">
                Total for {selectedProducts.length}{" "}
                {selectedProducts.length === 1 ? "item" : "items"}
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
                <p className="vt-fbt__savings">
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
                {isAdding ? "ADDING SELECTED..." : "ADD SELECTED TO CART"}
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
