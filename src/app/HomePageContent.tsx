import { JsonLd } from "@/components/seo/JsonLd";
import { fetchAllCategories } from "@/services/categoryService";
import { fetchBanners } from "@/services/bannerService";
import { fetchBlogs } from "@/services/blogService";
import { fetchReviews } from "@/services/reviewService";
import { fetchAllProducts } from "@/services/productService";
import { HeroBannerSection } from "@/components/sections/HeroBannerSection";
import { RecentlyViewedSection } from "@/components/sections/RecentlyViewedSection";
import type { SectionHeadingProps } from "@/components/shared/SectionHeading";
import { getWebSiteSchema } from "@/lib/schema";
import { HomePromiseStrip } from "@/components/home/HomePromiseStrip";
import { HomeCategoryShelf } from "@/components/home/HomeCategoryShelf";
import { HomeMarquee } from "@/components/home/HomeMarquee";
import { HomeSectionHeader } from "@/components/home/HomeSectionHeader";
import {
  HomeFeaturedProducts,
  type FeaturedTab,
} from "@/components/home/HomeFeaturedProducts";
import { HomePromotions, type PromoTile } from "@/components/home/HomePromotions";
import { HomeBestSellers } from "@/components/home/HomeBestSellers";
import { HomeStory } from "@/components/home/HomeStory";
import { HomeReviews, type HomeReview } from "@/components/home/HomeReviews";
import { HomeJournal } from "@/components/home/HomeJournal";
import {
  isDisplayableReview,
  reviewPlainText,
  toHomeProduct,
  topDiscount,
  uniqueProducts,
  type HomeProduct,
} from "@/components/home/homeData";

const RECENTLY_VIEWED_HEADING: SectionHeadingProps = {
  eyebrow: "CONTINUE SHOPPING",
  title: "Recently Viewed Products",
  description:
    "Pick up where you left off and continue exploring your favorite products.",
};

const FEATURED_PER_TAB = 8;

function buildFeaturedTabs(
  newArrivals: HomeProduct[],
  bestDeals: HomeProduct[],
  catalogue: HomeProduct[],
): FeaturedTab[] {
  const tabs: FeaturedTab[] = [];
  if (bestDeals.length) {
    tabs.push({ id: "offers", label: "Special offers", products: bestDeals.slice(0, FEATURED_PER_TAB) });
  }
  if (newArrivals.length) {
    tabs.push({ id: "new", label: "New arrivals", products: newArrivals.slice(0, FEATURED_PER_TAB) });
  }

  const byCategory = new Map<string, HomeProduct[]>();
  for (const product of catalogue) {
    if (!product.categoryLabel) continue;
    const list = byCategory.get(product.categoryLabel) ?? [];
    list.push(product);
    byCategory.set(product.categoryLabel, list);
  }
  [...byCategory.entries()]
    .filter(([, products]) => products.length >= 3)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 3)
    .forEach(([label, products]) => {
      tabs.push({
        id: `category-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        label,
        products: products.slice(0, FEATURED_PER_TAB),
      });
    });

  return tabs;
}

function buildReviews(
  rows: Array<{ id: number; rating: number; comment: string; userName: string; productName: string; createdAt: string }>,
): HomeReview[] {
  const cleaned = rows
    .map((row) => ({
      id: row.id,
      rating: Number(row.rating) || 0,
      text: reviewPlainText(row.comment),
      userName: (row.userName || "").trim(),
      productName: (row.productName || "").trim(),
      createdAt: row.createdAt,
    }))
    .filter((review) => review.userName && isDisplayableReview(review.text));

  // Lead with the highest-rated review whose length suits the large quote.
  const leadIndex = cleaned.reduce((best, review, index) => {
    const fits = review.text.length >= 40 && review.text.length <= 280;
    if (!fits) return best;
    if (best < 0 || review.rating > cleaned[best].rating) return index;
    return best;
  }, -1);
  if (leadIndex > 0) {
    const [lead] = cleaned.splice(leadIndex, 1);
    cleaned.unshift(lead);
  }
  return cleaned.slice(0, 5);
}

export default async function HomePageContent() {
  const [
    banners,
    categoriesData,
    blogsData,
    reviewsData,
    newArrivalsProductsData,
    bestSellersProductsData,
    bestDealsProductsData,
  ] = await Promise.all([
    fetchBanners(),
    fetchAllCategories({ pageNumber: 1, pageSize: 8 }),
    fetchBlogs({ pageNumber: 1, pageSize: 10 }),
    fetchReviews({ pageNumber: 1, pageSize: 10 }),
    fetchAllProducts({
      pageNumber: 1,
      pageSize: 10,
      sortBy: "newest",
      newArrivals: true,
    }),
    fetchAllProducts({
      pageNumber: 1,
      pageSize: 10,
      sortBy: "newest",
      bestSellers: true,
    }),
    fetchAllProducts({
      pageNumber: 1,
      pageSize: 10,
      sortBy: "discount_desc",
      bestDeals: true,
    }),
  ]);
  const newArrivalProducts = newArrivalsProductsData.rows.map(toHomeProduct);
  const bestSellerProducts = bestSellersProductsData.rows.map(toHomeProduct);
  const bestDealProducts = bestDealsProductsData.rows.map(toHomeProduct);
  const reviews = buildReviews(reviewsData.rows);
  const blogs = blogsData.rows;
  const categories = categoriesData.rows.slice(0, 8);

  const catalogue = uniqueProducts([
    bestSellerProducts,
    newArrivalProducts,
    bestDealProducts,
  ]);
  const featuredTabs = buildFeaturedTabs(newArrivalProducts, bestDealProducts, catalogue);

  // Spotlight the smaller collections that the product feeds rarely surface.
  const promoTiles: PromoTile[] = categories
    .filter((category) => (category.productCount ?? 0) > 0 && (category.mobileImage || category.image))
    .sort((a, b) => (a.productCount ?? 0) - (b.productCount ?? 0))
    .slice(0, 2)
    .map((category) => ({
      category,
      discount: topDiscount(
        catalogue.filter((product) => product.categorySlug === category.slug),
      ),
    }));

  return (
    <div className="vt-home">
      <JsonLd data={getWebSiteSchema()} />
      <HeroBannerSection banners={banners} />

      <div className="vt-hero">
        <div className="container">
          <HomePromiseStrip />
        </div>
      </div>

      <HomeCategoryShelf categories={categories} />

      <HomeMarquee />

      {featuredTabs.length ? (
        <section className="vt-section vt-featured-section" aria-labelledby="vt-featured-title">
          <div className="container">
            <HomeSectionHeader
              id="vt-featured-title"
              eyebrow="Featured products"
              title={
                <>
                  Picked for your <em>pantry</em>
                </>
              }
              description="Newly added staples and special prices on everyday essentials, picked from across the store."
              action={{ href: "/products", label: "View all products" }}
            />
            <HomeFeaturedProducts tabs={featuredTabs} />
          </div>
        </section>
      ) : null}

      <HomePromotions
        tiles={promoTiles}
        dealDiscount={topDiscount(bestDealProducts)}
        dealCount={bestDealsProductsData.count}
      />

      <HomeBestSellers products={bestSellerProducts} />

      <HomeStory />

      <HomeReviews reviews={reviews} />

      <HomeJournal posts={blogs} />

      <RecentlyViewedSection heading={RECENTLY_VIEWED_HEADING} />
    </div>
  );
}
