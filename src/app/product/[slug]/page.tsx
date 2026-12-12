import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ReviewSection from "@/components/product/ReviewSection";
import ProductDetail from "@/components/product/ProductDetail";
import { FrequentlyBoughtTogether } from "@/components/product/FrequentlyBoughtTogether";
import { PURCHASE_CARD_SLOT_ID } from "@/components/product/purchaseDockSlot";
import {
  normalizeProductCertificates,
  SAMPLE_PRODUCT_CERTIFICATE,
} from "@/components/product/productCertificate";
import { ProductFaqSection } from "@/components/product/ProductFaqSection";
import { ProductSection } from "@/components/sections/ProductSection";
import {
  fetchProductBySlug,
  fetchSameCategoryProducts,
  normalizeAttributes,
  normalizeVariants,
  toNumber,
} from "@/components/product/productApi";
import { fetchWebsiteCoupons } from "@/services/couponService";
import { ShopSeedLink } from "@/components/shop/ShopSeedLink";
import { ScrollToTopOnMount } from "@/components/shared/ScrollToTopOnMount";
import { FeatherEye } from "@/components/home/HomeSectionHeader";
import { normalizeSpaces } from "@/lib/richText";
import {
  MobileCollapsible,
  MobileProductTopBar,
} from "@/components/product/MobileProductChrome";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getBreadcrumbSchema,
  getFaqPageSchema,
  getProductSchema,
} from "@/lib/schema";
import { getProductPageMetadata } from "@/lib/seo";
import { buildProductVariantUrl } from "@/components/product/productVariantUtils";
import { getProductWebpImageUrl } from "@/utils/optimizedImage";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ variant?: string | string[] }>;
};

function pickVariantParam(
  value: string | string[] | undefined,
): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (Array.isArray(value)) {
    const first = value.find((item) => typeof item === "string" && item.trim());
    return first?.trim() || null;
  }
  return null;
}

// export async function generateMetadata({
//   params,
// }: PageProps): Promise<Metadata> {
//   const { slug } = await params;
//   const product = await fetchProductBySlug(slug);

//   if (!product) {
//     return { title: "Product not found | Vrindavan Rasa" };
//   }

//   const name = product.productName?.trim() || "Product";
//   const firstVariant = product.variants?.[0];
//   const firstVariantImages = firstVariant?.images as
//     | Array<Record<string, unknown>>
//     | undefined;
//   const firstVariantImage = firstVariantImages?.[0];
//   const image = firstVariantImage
//     ? getProductWebpImageUrl(
//       {
//         originalUrl: String(firstVariantImage.originalUrl ?? firstVariantImage.url ?? ""),
//         url: String(firstVariantImage.originalUrl ?? firstVariantImage.url ?? ""),
//         webp400: String(firstVariantImage.webp400 ?? "") || null,
//         webp800: String(firstVariantImage.webp800 ?? "") || null,
//         webp1200: String(firstVariantImage.webp1200 ?? "") || null,
//       },
//       1200,
//     ) || null
//     : null;

//   const description =
//     product.shortDescription?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() ||
//     undefined;

//   return getProductPageMetadata(name, {
//     slug: product.productSlug || slug,
//     description,
//     image,
//   });
// }

export default async function ProductDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const query = searchParams ? await searchParams : undefined;
  const variantFromQuery = pickVariantParam(query?.variant);

  // Start independent requests together so coupons do not add to PDP latency.
  const productPromise = fetchProductBySlug(slug);
  const couponsPromise = fetchWebsiteCoupons();
  const product = await productPromise;
  if (!product) {
    notFound();
  }

  // Cards / bookmarks may hit /product/{variantSlug}. Canonicalize immediately
  // so the address bar does not jump after client hydrate.
  if (product.productSlug && slug !== product.productSlug) {
    redirect(buildProductVariantUrl(product.productSlug, slug));
  }

  const categoryId = Number(product.category?.id);
  const [availableCoupons, recommendedProducts] = await Promise.all([
    couponsPromise,
    Number.isFinite(categoryId) && categoryId > 0
      ? fetchSameCategoryProducts({
        categoryId,
        excludeProductId: product.id,
        limit: 8,
      })
      : Promise.resolve([]),
  ]);

  const normalizedVariants = normalizeVariants(
    product.variants as Parameters<typeof normalizeVariants>[0]
  );
  const baseImages = normalizedVariants[0]?.images ?? [];

  const requestedVariantSlug = variantFromQuery;

  const reviewList = (product.reviews || []).map((review) => ({
    id: String(review.id),
    userName: review.userName || "Customer",
    rating: toNumber(review.rating) || 0,
    comment: review.comment || "",
    date: review.createdAt
      ? new Date(review.createdAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
      : "",
    createdAt: review.createdAt || "",
    verified: Boolean(review.verified),
  }));

  const validRatings = reviewList
    .map((review) => review.rating)
    .filter((rating) => rating > 0);
  const averageRating = validRatings.length
    ? Number(
      (
        validRatings.reduce((sum, rating) => sum + rating, 0) /
        validRatings.length
      ).toFixed(1)
    )
    : 0;

  const detailProduct = {
    id: product.id,
    title: product.productName,
    slug: product.productSlug,
    shortDescription: product.shortDescription || "",
    brandName: product.brand?.brandName || null,
    categoryName: product.category?.categoryName || null,
    baseImages,
    attributes: normalizeAttributes(
      (product.attributes as Parameters<typeof normalizeAttributes>[0]) ?? [],
      (product.productAttributes as Parameters<typeof normalizeAttributes>[1]) ?? []
    ),
    variants: normalizedVariants,
    rating: averageRating,
    reviewCount: reviewList.length,
    availableCoupons,
    // TODO(dev team): remove the sample fallback once products carry real
    // certificate PDFs in the API `certificate` field.
    certificates: normalizeProductCertificates(
      product.certificate || SAMPLE_PRODUCT_CERTIFICATE,
    ),
  };

  const faqItems =
    product.faqs && product.faqs.length > 0
      ? product.faqs
        .slice()
        .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
        .map((faq) => ({
          id: String(faq.id),
          question: faq.question,
          answer: faq.answer,
        }))
      : [];

  const recommendedCards = recommendedProducts.map((item) => ({
    id: item.id,
    slug: item.slug,
    name: item.name,
    description: item.description,
    price: item.price,
    originalPrice: item.originalPrice,
    discountPercentage: item.discountPercentage,
    image: item.image,
    category: item.category || product.category?.categoryName || "",
    rating: item.rating,
    reviewCount: item.reviewCount,
    inStock: item.inStock,
  }));

  const frequentlyBoughtTogetherCards = (
    product.frequentlyBoughtTogether ?? []
  ).map((item) => ({
    id: String(item.variantId),
    slug: item.productSlug || undefined,
    variantSlug: item.variantSlug,
    name: item.productName,
    description: item.shortDescription || "",
    price: Number(item.finalPrice ?? 0),
    originalPrice:
      item.originalPrice !== null ? Number(item.originalPrice) : undefined,
    discountPercentage:
      item.discountPercentage > 0 ? item.discountPercentage : undefined,
    image: item.image || "",
    category: item.category?.categoryName || product.category?.categoryName || "",
    rating: Number(item.rating) || 0,
    reviewCount: Number(item.reviewCount) || 0,
    inStock: Boolean(item.inStock),
  }));

  const categorySlug = product.category?.categorySlug?.trim();
  const categoryShopSeed = categorySlug
    ? { categorySlugs: [categorySlug] }
    : undefined;

  const primaryVariant =
    (requestedVariantSlug
      ? normalizedVariants.find((v) => v.slug === requestedVariantSlug)
      : null) ||
    normalizedVariants[0] ||
    null;

  const currentProductCard = primaryVariant
    ? {
        id: String(primaryVariant.id),
        slug: product.productSlug,
        variantSlug: primaryVariant.slug,
        name: `${product.productName}${primaryVariant.name ? ` ${primaryVariant.name}` : ""}`,
        description: product.shortDescription || "",
        price: Number(
          primaryVariant.pricing.finalPrice ??
            primaryVariant.pricing.sellingPrice ??
            primaryVariant.price ??
            0,
        ),
        originalPrice: Number(
          primaryVariant.pricing.sellingPrice ?? primaryVariant.price ?? 0,
        ),
        image: primaryVariant.images[0] || baseImages[0] || "",
        category: product.category?.categoryName || "",
        rating: averageRating,
        reviewCount: reviewList.length,
        inStock: Number(primaryVariant.stock) > 0,
      }
    : null;
  const frequentlyBoughtTogetherSectionCards = currentProductCard
    ? [currentProductCard, ...frequentlyBoughtTogetherCards]
    : frequentlyBoughtTogetherCards;

  const productPath = `/product/${product.productSlug || slug}`;
  const plainDescription =
    product.shortDescription?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() ||
    product.description?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() ||
    undefined;

  const offerPrice =
    primaryVariant?.pricing.finalPrice ??
    primaryVariant?.pricing.sellingPrice ??
    primaryVariant?.price ??
    null;

  const schemas: Array<Record<string, unknown>> = [
    getProductSchema({
      name: product.productName,
      description: plainDescription,
      images: baseImages,
      sku: primaryVariant?.sku,
      brandName: product.brand?.brandName,
      price: offerPrice,
      inStock: primaryVariant ? Number(primaryVariant.stock) > 0 : undefined,
      path: productPath,
      ratingValue: averageRating,
      reviewCount: reviewList.length,
    }),
    getBreadcrumbSchema([
      { name: "Home", path: "/" },
      ...(categorySlug && product.category?.categoryName
        ? [
          {
            name: product.category.categoryName,
            path: `/category/${categorySlug}`,
          },
        ]
        : [{ name: "Shop", path: "/products" }]),
      { name: product.productName, path: productPath },
    ]),
  ];

  const productFaqSchema = getFaqPageSchema(
    faqItems.map((item) => ({ question: item.question, answer: item.answer }))
  );
  if (productFaqSchema) schemas.push(productFaqSchema);

  return (
    <div className="vt-pdp vt-cards">
      <JsonLd data={schemas} />
      <div className="container product-page-shell">
        <ScrollToTopOnMount />

        <nav className="product-breadcrumbs vt-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <ShopSeedLink seed={categoryShopSeed}>
            {product.category?.categoryName || "Shop"}
          </ShopSeedLink>
          <span aria-hidden="true">/</span>
          <span className="is-current" aria-current="page">
            {product.productName}
          </span>
        </nav>

        <MobileProductTopBar />

        <ProductDetail
          product={detailProduct}
          fallbackImages={baseImages}
          initialVariantSlug={requestedVariantSlug}
        />

        {frequentlyBoughtTogetherCards.length > 0 && (
          <FrequentlyBoughtTogether
            key={frequentlyBoughtTogetherSectionCards.map((item) => item.id).join(":")}
            products={frequentlyBoughtTogetherSectionCards}
          />
        )}

        {(product.description || product.shortDescription) && (
          <section
            className="product-section-block product-copy-block vt-pdp-story"
            aria-labelledby="product-description-title"
          >
            <header className="vt-pdp-story__head">
              <p className="vt-eyebrow">
                <FeatherEye className="vt-eyebrow__mark" />
                About this product
              </p>
              <h2
                id="product-description-title"
                className="vt-title product-section-heading"
              >
                Product <em>description</em>
              </h2>
              {/* Sticky buy card is portalled in here by ProductPurchaseDock. */}
              <div id={PURCHASE_CARD_SLOT_ID} className="vt-pdp-buy-slot" />
            </header>
            <MobileCollapsible>
              <div
                className="product-copy-content rich-html"
                dangerouslySetInnerHTML={{
                  __html: normalizeSpaces(
                    (product.description || product.shortDescription || "").trim()
                  ),
                }}
              />
            </MobileCollapsible>
          </section>
        )}

        {faqItems.length > 0 && <ProductFaqSection items={faqItems} />}

        <div className="product-reviews-wrap">
          <ReviewSection productId={product.id} reviews={reviewList} />
        </div>
      </div>

      {recommendedCards.length > 0 && (
        <ProductSection
          heading={{
            title: "You May Also Like",
            eyebrow: "RECOMMENDED FOR YOU",
            description: product.category?.categoryName
              ? `More from ${product.category.categoryName}`
              : "Products from the same category",
          }}
          products={recommendedCards}
          viewAllLink="/products"
          viewAllSeed={categoryShopSeed}
        />
      )}
    </div>
  );
}
