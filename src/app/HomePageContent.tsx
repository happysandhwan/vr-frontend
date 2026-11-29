import { JsonLd } from "@/components/seo/JsonLd";
import { fetchAllCategories } from "@/services/categoryService";
import { fetchBanners } from "@/services/bannerService";
import { fetchBlogs } from "@/services/blogService";
import { fetchReviews } from "@/services/reviewService";
import { fetchAllProducts } from "@/services/productService";
import { HeroBannerSection } from "@/components/sections/HeroBannerSection";
import { WhyChooseSection } from "@/components/sections/WhyChooseSection";
import { CategorySection } from "@/components/sections/CategorySection";
import { RecentlyViewedSection } from "@/components/sections/RecentlyViewedSection";
import { ProductSection } from "@/components/sections/ProductSection";
import { ProductReviewsShowcase } from "@/components/sections/ProductReviewsShowcase";
import { QualityPromiseSection } from "@/components/sections/QualityPromiseSection";
import { OurStorySection } from "@/components/sections/OurStorySection";
import { BlogSection } from "@/components/sections/BlogSection";
import type { SectionHeadingProps } from "@/components/shared/SectionHeading";
import { mapStoreListProduct } from "@/services/shopProductMapper";
import { getWebSiteSchema } from "@/lib/schema";
import styles from "./HomePageContent.module.css";

const HOME_SECTION_HEADINGS: Record<string, SectionHeadingProps> = {
  whyChoose: {
    eyebrow: "✦ WHY SHOP WITH US ✦",
    title: "Why Choose",
    accent: "Vrindavan Rasa",
    description:
      "Discover carefully selected Indian groceries, spices, sweets, pooja essentials and lifestyle products, sourced with quality and authenticity in mind.",
  },
  categories: {
    eyebrow: "✦ SHOP BY CATEGORY ✦",
    title: "Shop Authentic Indian",
    accent: "Groceries & Essentials",
    description:
      "Explore authentic Indian spices, sweets, pooja essentials, dry fruits, snacks, personal care products and everyday household essentials—all in one place.",
  },
  recentlyViewed: {
    eyebrow: "✦ CONTINUE SHOPPING ✦",
    title: "Recently Viewed",
    accent: "Products",
    description:
      "Pick up where you left off and continue exploring your favorite products.",
  },
  newArrivals: {
    eyebrow: "✦ NEW ARRIVALS ✦",
    title: "Discover New Products &",
    accent: "Everyday Essentials",
    description:
      "Be the first to explore newly added groceries, pooja products, traditional accessories, wellness items and more.",
  },
  bestSellers: {
    eyebrow: "✦ CUSTOMER FAVORITES ✦",
    title: "Best-Selling Indian",
    accent: "Groceries & Spices",
    description:
      "Shop the Indian groceries, authentic spices, snacks, sweets and everyday essentials loved by our customers.",
  },
  bestDeals: {
    eyebrow: "✦ SPECIAL OFFERS ✦",
    title: "Save More on Your",
    accent: "Everyday Essentials",
    description:
      "Discover limited-time offers and special prices on groceries, spices, snacks, wellness products and other customer favorites.",
  },
  reviews: {
    eyebrow: "✦ CUSTOMER REVIEWS ✦",
    title: "Loved by",
    accent: "Our Customers",
    description: "What customers are saying about products they love.",
  },
  blogs: {
    eyebrow: "✦ OUR BLOG ✦",
    title: "Latest Articles &",
    accent: "Healthy Living Tips",
    description:
      "Explore expert tips, healthy recipes, wellness guides, festive traditions, and buying advice to help you live healthier with Vrindavan Rasa.",
  },
};

export default async function HomePageContent() {
  const banners = await fetchBanners();
  const categoriesData = await fetchAllCategories({
    pageNumber: 1,
    pageSize: 8,
  });
  const blogsData = await fetchBlogs({ pageNumber: 1, pageSize: 10 });
  const reviewsData = await fetchReviews({ pageNumber: 1, pageSize: 10 });
  const newArrivalsProductsData = await fetchAllProducts({
    pageNumber: 1,
    pageSize: 10,
    sortBy: "newest",
    newArrivals: true,
  });
  const bestSellersProductsData = await fetchAllProducts({
    pageNumber: 1,
    pageSize: 10,
    sortBy: "newest",
    bestSellers: true,
  });
  const bestDealsProductsData = await fetchAllProducts({
    pageNumber: 1,
    pageSize: 10,
    sortBy: "discount_desc",
    bestDeals: true,
  });
  const newArrivalProducts = newArrivalsProductsData.rows;
  const bestSellerProducts = bestSellersProductsData.rows;
  const bestDealProducts = bestDealsProductsData.rows;
  const reviews = reviewsData.rows;
  const blogs = blogsData.rows;
  const categories = categoriesData.rows;

  return (
    <div className={styles.homePage}>
      <JsonLd data={getWebSiteSchema()} />
      <HeroBannerSection banners={banners} />
      <WhyChooseSection heading={HOME_SECTION_HEADINGS.whyChoose} />
      <CategorySection
        heading={HOME_SECTION_HEADINGS.categories}
        categories={categories.slice(0, 8)}
      />
      <ProductSection
        heading={HOME_SECTION_HEADINGS.bestSellers}
        products={bestSellerProducts.map(mapStoreListProduct)}
        viewAllLink="/products"
        viewAllLabel="View All Best Sellers"
      />
      <QualityPromiseSection />
      <ProductSection
        heading={HOME_SECTION_HEADINGS.newArrivals}
        products={newArrivalProducts.map(mapStoreListProduct)}
        viewAllLink="/products"
        viewAllLabel="View All New Arrivals"
      />
      <ProductSection
        heading={HOME_SECTION_HEADINGS.bestDeals}
        products={bestDealProducts.map(mapStoreListProduct)}
        viewAllLink="/products"
        viewAllLabel="View All Special Offers"
      />
      <OurStorySection />
      <ProductReviewsShowcase
        heading={HOME_SECTION_HEADINGS.reviews}
        reviews={reviews}
      />
      <BlogSection
        heading={HOME_SECTION_HEADINGS.blogs}
        posts={blogs}
        viewAllLabel="View All Blogs"
      />
      <RecentlyViewedSection heading={HOME_SECTION_HEADINGS.recentlyViewed} />
    </div>
  );
}
