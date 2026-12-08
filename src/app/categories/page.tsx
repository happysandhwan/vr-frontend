import type { Metadata } from "next";
import { CategoriesPageContent } from "@/components/categories/CategoriesPageContent";
import { fetchAllCategories } from "@/services/categoryService";
import { fetchBanners } from "@/services/bannerService";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getBreadcrumbSchema,
  getCollectionPageSchema,
} from "@/lib/schema";
import { SEO_PAGES, getStaticPageMetadata } from "@/lib/seo";
import { HeroBannerSection } from "@/components/sections/HeroBannerSection";

export const metadata: Metadata = getStaticPageMetadata("categories");

export default async function CategoriesPage() {
  const categoriesData = await fetchAllCategories({
    pageNumber: 1,
    pageSize: 50,
  });
  const banners = await fetchBanners();
  const page = SEO_PAGES.categories;

  return (
    <>
      <JsonLd
        data={[
          getCollectionPageSchema({
            name:
              page.title.replace(/\s*\|\s*Vrindavan Rasa\s*$/i, "").trim() ||
              "Categories",
            path: "/categories",
            description: page.description,
          }),
          getBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Categories", path: "/categories" },
          ]),
        ]}
      />
      <div className="vt-banner vt-categories-banner container">
        <HeroBannerSection banners={banners} />
      </div>
      <CategoriesPageContent categories={categoriesData.rows} />
    </>
  );
}





