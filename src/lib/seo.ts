import type { Metadata } from "next";
import { getSiteName, getSiteUrl } from "@/lib/site";

const SITE_NAME = getSiteName();
/**
 * Public 1200×630 JPEG kept small for reliable social-card previews.
 */
const DEFAULT_OG_IMAGE = "/images/og-image.jpg";
const DEFAULT_OG_IMAGE_WIDTH = 1200;
const DEFAULT_OG_IMAGE_HEIGHT = 630;
const DEFAULT_OG_IMAGE_TYPE = "image/jpeg";
const DEFAULT_OG_IMAGE_ALT = "Vrindavan Tattva | Premium Groceries, Puja Items & Daily Essentials";

export type SeoPageKey =
  | "home"
  | "shop"
  | "categories"
  | "about"
  | "contact"
  | "blog"
  | "faq"
  | "privacy"
  | "terms"
  | "shipping"
  | "returnRefund"
  | "cancellation";

type SeoEntry = {
  title: string;
  description: string;
  keywords?: string;
  path: string;
};

/** Static page SEO metadata, keyed by route. */

export const SEO_PAGES: Record<SeoPageKey, SeoEntry> = {
  home: {
    title: "Vrindavan Tattva | Premium Indian Food & Groceries",
    description:
      "Shop premium Indian food products, spices, dry fruits, rice, pulses, ghee, edible oils, sweets and healthy snacks at Vrindavan Tattva. Quality food delivered across India.",
    keywords:
      "Vrindavan Tattva, premium Indian food, online grocery India, spices, dry fruits, rice, pulses, ghee, edible oils, Indian sweets, healthy snacks, food products",
    path: "/",
  },

  shop: {
    title: "Shop Premium Food Products & Groceries | Vrindavan Tattva",
    description:
      "Explore premium spices, dry fruits, rice, pulses, ghee, edible oils, traditional sweets, healthy snacks and everyday food essentials at Vrindavan Tattva.",
    path: "/products",
  },

  categories: {
    title: "Food & Grocery Categories | Vrindavan Tattva",
    description:
      "Explore food categories including spices, dry fruits, nuts, rice, grains, pulses, ghee, edible oils, sweets, snacks and healthy food products.",
    path: "/categories",
  },

  about: {
    title: "About Vrindavan Tattva | Premium Indian Food Brand",
    description:
      "Discover Vrindavan Tattva, an Indian food brand offering carefully selected spices, grains, pulses, dry fruits, ghee, edible oils and traditional food products.",
    keywords:
      "Vrindavan Tattva, Indian food brand, premium food products, quality groceries, traditional Indian food, premium spices, dry fruits and nuts",
    path: "/about-us",
  },

  contact: {
    title: "Contact Vrindavan Tattva | Customer Support",
    description:
      "Contact Vrindavan Tattva for food product enquiries, order assistance, delivery information and customer support.",
    path: "/contact-us",
  },

  blog: {
    title: "Food Recipes, Nutrition & Grocery Tips | Vrindavan Tattva",
    description:
      "Explore Indian recipes, food guides, ingredient benefits, nutrition tips, cooking ideas and helpful grocery shopping advice.",
    path: "/blogs",
  },

  faq: {
    title: "Frequently Asked Questions | Vrindavan Tattva",
    description:
      "Find answers about food products, orders, shipping, payments, returns, refunds and customer support at Vrindavan Tattva.",
    path: "/faq",
  },

  privacy: {
    title: "Privacy Policy | Vrindavan Tattva",
    description:
      "Learn how Vrindavan Tattva collects, uses and protects your personal information.",
    path: "/privacy-policy",
  },

  terms: {
    title: "Terms & Conditions | Vrindavan Tattva",
    description:
      "Review the terms and conditions governing your use of Vrindavan Tattva and its products and services.",
    path: "/terms-and-conditions",
  },

  shipping: {
    title: "Shipping Policy | Vrindavan Tattva",
    description:
      "Learn about delivery areas, shipping methods, order processing and delivery timelines at Vrindavan Tattva.",
    path: "/shipping-policy",
  },

  returnRefund: {
    title: "Refund & Replacement Policy | Vrindavan Tattva",
    description:
      "Vrindavan Tattva does not accept food returns. See when we replace or refund damaged, wrong, expired or missing items.",
    path: "/refund-replacement-policy",
  },

  cancellation: {
    title: "Cancellation Policy | Vrindavan Tattva",
    description:
      "Learn how and when you can cancel an order placed with Vrindavan Tattva.",
    path: "/cancellation-policy",
  },
};


/** CMS slug → SEO page key (supports common slug variants). */
const CMS_SLUG_SEO: Record<string, SeoPageKey> = {
  "about-us": "about",
  "about": "about",
  "faq": "faq",
  "faqs": "faq",
  "privacy-policy": "privacy",
  "privacy": "privacy",
  "terms-and-conditions": "terms",
  "terms-conditions": "terms",
  "terms": "terms",
  "shipping-policy": "shipping",
  "shipping": "shipping",
  "refund-replacement-policy": "returnRefund",
  "return-refund-policy": "returnRefund",
  "return-and-refund-policy": "returnRefund",
  "returns-policy": "returnRefund",
  "returns": "returnRefund",
  "cancellation-policy": "cancellation",
  "cancellation": "cancellation",
};

function absoluteUrl(path: string): string {
  const site = getSiteUrl();
  if (!path || path === "/") return site;
  return new URL(path.startsWith("/") ? path : `/${path}`, `${site}/`).toString();
}

function cleanMetaDescription(value: string, maxLength = 160): string {
  return value
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function getCanonicalUrl(
  path: string,
  requestedCanonicalUrl?: string,
): string {
  const fallback = absoluteUrl(path);
  if (!requestedCanonicalUrl?.trim()) return fallback;

  try {
    const url = new URL(requestedCanonicalUrl.trim(), getSiteUrl());
    if (url.protocol !== "http:" && url.protocol !== "https:") return fallback;
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return fallback;
  }
}

function ogImageUrl(image?: string | null): string {
  if (image?.trim()) {
    if (/^https?:\/\//i.test(image)) return image.trim();
    return absoluteUrl(image.trim());
  }
  return absoluteUrl(DEFAULT_OG_IMAGE);
}

function isDefaultOgImage(url: string): boolean {
  return url.includes("/images/og-image.jpg");
}

/** Open Graph / Twitter image object WhatsApp and Facebook can scrape. */
export function getOgImage(image?: string | null) {
  const url = ogImageUrl(image);
  const isDefault = isDefaultOgImage(url);

  return {
    url,
    secureUrl: url.startsWith("https:") ? url : undefined,
    type: isDefault ? DEFAULT_OG_IMAGE_TYPE : undefined,
    width: isDefault ? DEFAULT_OG_IMAGE_WIDTH : undefined,
    height: isDefault ? DEFAULT_OG_IMAGE_HEIGHT : undefined,
    alt: isDefault ? DEFAULT_OG_IMAGE_ALT : SITE_NAME,
  };
}

type BuildMetadataOptions = {
  title: string;
  description: string;
  path: string;
  keywords?: string;
  image?: string | null;
  robots?: Metadata["robots"];
  type?: "website" | "article" | "product";
  canonicalUrl?: string | null;
  openGraphTitle?: string;
  openGraphDescription?: string;
};

/** Build Next.js Metadata with canonical, Open Graph, and Twitter cards. */
export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  image,
  robots,
  type = "website",
  canonicalUrl: requestedCanonicalUrl,
  openGraphTitle,
  openGraphDescription,
}: BuildMetadataOptions): Metadata {
  const canonical = getCanonicalUrl(path, requestedCanonicalUrl || undefined);
  const ogImage = getOgImage(image);

  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical },
    robots,
    openGraph: {
      ...(type === "product" ? {} : { type }),
      siteName: SITE_NAME,
      locale: "en_IN",
      title: openGraphTitle || title,
      description: openGraphDescription || description,
      url: canonical,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: openGraphTitle || title,
      description: openGraphDescription || description,
      images: [ogImage.url],
    },
  };
}

export function getStaticPageMetadata(key: SeoPageKey): Metadata {
  const page = SEO_PAGES[key];
  return buildPageMetadata({
    title: page.title,
    description: page.description,
    path: page.path,
    keywords: page.keywords,
  });
}

export function getCmsPageMetadata(
  slug: string,
  fallbackTitle?: string,
  fallbackDescription?: string,
): Metadata | null {
  const key = CMS_SLUG_SEO[slug.trim().toLowerCase()];
  if (key) {
    const page = SEO_PAGES[key];
    return buildPageMetadata({
      title: page.title,
      description: page.description,
      path: page.path,
      keywords: page.keywords,
    });
  }

  if (!fallbackTitle) return null;

  return buildPageMetadata({
    title: `${fallbackTitle} | ${SITE_NAME}`,
    description:
      cleanMetaDescription(fallbackDescription || "") ||
      `${fallbackTitle} — ${SITE_NAME}.`,
    path: `/${slug}`,
  });
}

export function getProductPageMetadata(productName: string, options?: {
  slug?: string;
  image?: string | null;
}): Metadata {
  const name = productName.trim() || "Product";
  const title = `Buy ${name} Online | ${SITE_NAME}`;
  const description = cleanMetaDescription(
    `Explore ${name} from ${SITE_NAME}. View product details, available pack sizes and pricing, and order online with convenient delivery across India.`,
    320,
  );

  return buildPageMetadata({
    title,
    description,
    path: options?.slug ? `/product/${options.slug}` : "/products",
    keywords: name.toLowerCase(),
    image: options?.image,
    robots: { index: true, follow: true },
    type: "product",
    openGraphTitle: title,
    openGraphDescription: description,
  });
}

export function getCategoryPageMetadata(categoryName: string, options?: {
  description?: string;
  slug?: string;
  image?: string | null;
}): Metadata {
  const name = categoryName.trim() || "Category";
  const title = `${name} | Shop Online | ${SITE_NAME}`;
  const description =
    options?.description?.trim() ||
    `Shop ${name} online at ${SITE_NAME}. Browse quality products with secure checkout and delivery across India.`;

  return buildPageMetadata({
    title,
    description: cleanMetaDescription(description),
    path: options?.slug ? `/category/${options.slug}` : "/categories",
    image: options?.image,
  });
}

/** Private / transactional pages — do not index. */
export const NOINDEX_ROBOTS: Metadata["robots"] = {
  index: false,
  follow: false,
  googleBot: { index: false, follow: false },
};

/** Search results — noindex but allow following links. */
export const NOINDEX_FOLLOW_ROBOTS: Metadata["robots"] = {
  index: false,
  follow: true,
  googleBot: { index: false, follow: true },
};

/** Resolve CMS slug to a known SEO page key (faq, privacy, about, …). */
export function getCmsSeoKey(slug: string): SeoPageKey | null {
  return CMS_SLUG_SEO[slug.trim().toLowerCase()] || null;
}

/** Prefer getOrganizationSchema from @/lib/schema */
export function getOrganizationJsonLd(): Record<string, unknown> {
  const site = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: site,
    logo: absoluteUrl("/logo/site-vertical-logo.svg"),
    description: SEO_PAGES.home.description,
  };
}

export {
  SITE_NAME,
  DEFAULT_OG_IMAGE, 
  DEFAULT_OG_IMAGE_WIDTH,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_TYPE,
  DEFAULT_OG_IMAGE_ALT,
  absoluteUrl as absoluteSeoUrl,
};
