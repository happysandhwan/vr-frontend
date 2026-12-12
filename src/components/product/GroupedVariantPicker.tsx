"use client";

import Image from "next/image";
import { Check, Sparkles } from "lucide-react";
import type { ProductVariantView } from "@/components/product/productApi";
import { buildAttributeGroups } from "@/components/product/productVariantUtils";

type GroupedVariantPickerProps = {
  variants: ProductVariantView[];
  attributeGroups: ReturnType<typeof buildAttributeGroups>;
  selectedVariantId: number | null;
  onSelectVariant: (variant: ProductVariantView) => void;
};

function formatCurrency(amount: number): string {
  // Round away float noise (e.g. 110.00000000000001) before display.
  const value = Math.round(amount * 100) / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function getBestOffer(variant: ProductVariantView) {
  return (
    variant.pricing.appliedOffer ??
    variant.pricing.availableOffers.find((offer) => offer.isApplied) ??
    null
  );
}

function getOfferLabel(variant: ProductVariantView): string | null {
  const offer = getBestOffer(variant);
  if (!offer) return null;

  const type = offer.discountType.toLowerCase();
  if (type === "percentage" || type === "percent") {
    const percentage = Math.round(Number(offer.discountValue) || 0);
    if (percentage > 0) return `FLAT ${percentage}% OFF`;
  }

  const savings =
    variant.pricing.totalDiscount || Number(offer.discountValue) || 0;
  return savings > 0 ? `FLAT ${formatCurrency(savings)} OFF` : "SPECIAL OFFER";
}

function getUnitPrice(
  variant: ProductVariantView,
  price: number | null,
): string | null {
  if (price === null || price <= 0) return null;

  const packageLabel = [
    variant.name,
    ...variant.variantAttributes.map((attribute) => attribute.value),
  ].join(" ");
  const match = packageLabel.match(/(\d+(?:\.\d+)?)\s*(kg|g|ml|l)\b/i);

  let quantity: number;
  let unit: "g" | "ml";
  if (match) {
    quantity = Number(match[1]);
    const matchedUnit = match[2].toLowerCase();
    if (matchedUnit === "kg") {
      quantity *= 1000;
      unit = "g";
    } else if (matchedUnit === "l") {
      quantity *= 1000;
      unit = "ml";
    } else {
      unit = matchedUnit === "g" ? "g" : "ml";
    }
  } else if (variant.packageWeightGrams && variant.packageWeightGrams > 0) {
    quantity = variant.packageWeightGrams;
    unit = "g";
  } else {
    return null;
  }

  return quantity > 0
    ? `${formatCurrency((price / quantity) * 100)} / 100 ${unit}`
    : null;
}

function getVariantLabels(
  variant: ProductVariantView,
  primaryAttributeId: number | undefined,
) {
  const primaryAttribute = variant.variantAttributes.find(
    (attribute) => attribute.attributeId === primaryAttributeId,
  );
  const title = primaryAttribute?.value || variant.name;
  const details = variant.variantAttributes
    .filter((attribute) => attribute.attributeId !== primaryAttributeId)
    .map((attribute) => attribute.value)
    .filter(Boolean);

  if (!details.length && variant.name !== title) {
    details.push(variant.name);
  }

  return { title, details: details.join(" · "), primaryAttribute };
}

export default function GroupedVariantPicker({
  variants,
  attributeGroups,
  selectedVariantId,
  onSelectVariant,
}: GroupedVariantPickerProps) {
  const groups =
    attributeGroups.length > 0
      ? attributeGroups
      : buildAttributeGroups(variants);
  if (!groups.length) return null;

  const primaryGroup = groups[0];
  const selectedVariant =
    variants.find((variant) => variant.id === selectedVariantId) ??
    variants[0] ??
    null;
  const selectedValue = selectedVariant?.variantAttributes.find(
    (attribute) => attribute.attributeId === primaryGroup.attributeId,
  )?.value;

  return (
    <section className="product-grouped-variants product-variant-offer-picker">
      <div className="product-variation-head">
        <Sparkles size={15} aria-hidden="true" />
        <h3 className="product-variation-title">
          {primaryGroup.name
            ? `Choose your ${primaryGroup.name}`
            : "Choose Options"}
        </h3>
      </div>

      {selectedValue ? (
        <div className="product-variant-group__selected">
          <span>Selected {primaryGroup.name}</span>
          <strong>{selectedValue}</strong>
        </div>
      ) : null}

      <div className="product-variant-group-list">
        {variants.map((variant) => {
          const isSelected = variant.id === selectedVariantId;
          const bestOffer = getBestOffer(variant);
          const offerLabel = getOfferLabel(variant);
          const finalPrice =
            variant.pricing.finalPrice ??
            variant.pricing.sellingPrice ??
            variant.price;
          const originalPrice = variant.pricing.sellingPrice;
          const savings =
            variant.pricing.totalDiscount > 0
              ? variant.pricing.totalDiscount
              : originalPrice !== null && finalPrice !== null
                ? Math.max(0, originalPrice - finalPrice)
                : 0;
          const { title, details, primaryAttribute } = getVariantLabels(
            variant,
            primaryGroup.attributeId,
          );
          const variantTag = variant.productVariantTags?.trim() || null;
          const unitPrice = getUnitPrice(variant, finalPrice);

          return (
            <button
              key={variant.id}
              type="button"
              className={[
                "product-variant-group__option",
                isSelected ? "is-selected" : "",
                variant.stock === 0 ? "is-out-of-stock" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => onSelectVariant(variant)}
              aria-pressed={isSelected}
              title={bestOffer?.offerName}
            >
              {variantTag ? (
                <span className="product-variant-group__badge">
                  {variantTag}
                </span>
              ) : null}

              <span className="product-variant-group__top">
                {primaryAttribute?.viewOption === "code" &&
                primaryAttribute.code ? (
                  <span
                    className="product-variant-group__swatch"
                    style={{ backgroundColor: primaryAttribute.code }}
                    aria-hidden="true"
                  />
                ) : primaryAttribute?.viewOption === "image" &&
                  primaryAttribute.image ? (
                  <Image
                    src={primaryAttribute.image}
                    alt=""
                    width={28}
                    height={28}
                    className="product-variant-group__image"
                  />
                ) : null}
                <span className="product-variant-group__option-label">
                  {title}
                </span>
                <span
                  className="product-variant-group__check"
                  aria-hidden="true"
                >
                  <Check size={12} strokeWidth={3.25} />
                </span>
              </span>

              {details ? (
                <span className="product-variant-group__option-detail">
                  {details}
                </span>
              ) : null}

              <span className="product-variant-group__body">
                {offerLabel ? (
                  <span className="product-variant-group__offer">
                    {offerLabel}
                  </span>
                ) : null}
                <span className="product-variant-group__option-prices">
                  {finalPrice !== null ? (
                    <strong className="product-variant-group__option-price">
                      {formatCurrency(finalPrice)}
                    </strong>
                  ) : null}
                  {originalPrice !== null &&
                  finalPrice !== null &&
                  originalPrice > finalPrice ? (
                    <del className="product-variant-group__option-strike">
                      {formatCurrency(originalPrice)}
                    </del>
                  ) : null}
                </span>
                {unitPrice ? (
                  <span className="product-variant-group__unit-price">
                    {unitPrice}
                  </span>
                ) : null}
              </span>

              {variant.stock === 0 ? (
                <span className="product-variant-group__foot product-variant-group__stock">
                  Out of stock
                </span>
              ) : savings > 0 ? (
                <span className="product-variant-group__foot product-variant-group__saving">
                  Save {formatCurrency(savings)}
                </span>
              ) : null}
              {bestOffer ? (
                <span className="sr-only">
                  Best offer: {bestOffer.offerName}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
