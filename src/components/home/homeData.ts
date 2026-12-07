/**
 * Homepage-only presentation helpers.
 * They reshape data that HomePageContent already fetches; no new requests are made.
 */
import type { WebsiteProductCardData } from "@/components/cards/ProductCard";
import type { Product } from "@/services/productService";
import { mapStoreListProduct } from "@/services/shopProductMapper";

/** Extra fields the all-products API returns that the shared `Product` type does not declare. */
type ProductRowExtras = {
  variantName?: string | null;
  baseProductName?: string | null;
  category?: { categoryName?: string | null; categorySlug?: string | null } | null;
};

export type HomeProduct = WebsiteProductCardData & {
  categoryLabel: string;
  categorySlug: string;
};

const BRAND_PREFIX = /^\s*vrindavan\s+(tattva|rasa)\s+/i;

function collapseSpaces(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

/** Drop the repeated brand prefix and a trailing pack size that is shown separately. */
function displayName(name: string, pack: string) {
  let next = collapseSpaces(name).replace(BRAND_PREFIX, "");
  if (pack) {
    const escaped = pack.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    next = next.replace(new RegExp(`\\s+${escaped}\\s*$`, "i"), "");
  }
  return next || collapseSpaces(name);
}

export function toHomeProduct(row: Product): HomeProduct {
  const extras = row as Product & ProductRowExtras;
  const base = mapStoreListProduct(row);
  const pack = collapseSpaces(extras.variantName ?? "");
  const categoryLabel = collapseSpaces(
    extras.category?.categoryName || row.categoryName || "",
  );

  return {
    ...base,
    name: displayName(base.name, pack),
    category: [categoryLabel, pack].filter(Boolean).join(" · "),
    categoryLabel,
    categorySlug: collapseSpaces(extras.category?.categorySlug ?? ""),
  };
}

export function uniqueProducts(lists: HomeProduct[][]): HomeProduct[] {
  const seen = new Set<string>();
  const out: HomeProduct[] = [];
  for (const list of lists) {
    for (const product of list) {
      if (seen.has(product.id)) continue;
      seen.add(product.id);
      out.push(product);
    }
  }
  return out;
}

/** Highest configured discount among the given products, or 0. */
export function topDiscount(products: HomeProduct[]): number {
  return products.reduce((max, product) => {
    const listPrice = Number(product.originalPrice || 0);
    if (!(listPrice > product.price && product.price > 0)) return max;
    const pct =
      product.discountPercentage ??
      Math.round(((listPrice - product.price) / listPrice) * 100);
    return Math.max(max, Math.round(pct));
  }, 0);
}

const ENTITY_MAP: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&lt;": "<",
  "&gt;": ">",
};

/** Review comments are stored as HTML; the homepage shows them as plain quoted text. */
export function reviewPlainText(html: string): string {
  return collapseSpaces(
    (html || "")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<\/p>/gi, " ")
      .replace(/<[^>]+>/g, "")
      .replace(/&[a-z#0-9]+;/gi, (entity) => ENTITY_MAP[entity] ?? " ")
      .replace(/ /g, " "),
  );
}

/**
 * Some approved reviews in the admin are seed/test copy ("Test data only",
 * "Replace with genuine customer feedback"). They are not customer opinions,
 * so the homepage leaves them out rather than presenting them as testimonials.
 */
const PLACEHOLDER_REVIEW =
  /\b(test data|sample text|for testing|this sample|replace with (an? )?(authentic|genuine|real)|fictional|fiction|lorem ipsum)\b/i;

export function isDisplayableReview(text: string): boolean {
  return text.length > 0 && !PLACEHOLDER_REVIEW.test(text);
}

export function firstSentence(text: string, maxLength = 150): string {
  const clean = collapseSpaces(text || "");
  const match = clean.match(/^(.+?[.!?])(\s|$)/);
  const sentence = match ? match[1] : clean;
  if (sentence.length <= maxLength) return sentence;
  const cut = sentence.slice(0, maxLength);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:–—-]\s*$/, "")}…`;
}
