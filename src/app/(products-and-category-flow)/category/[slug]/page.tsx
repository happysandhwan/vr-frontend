import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryShopDescription } from "@/components/shop/CategoryShopDescription";
import { AllProducts } from "@/components/shop/AllProducts";
import { StoreCatalogSkeleton } from "@/components/shop/StoreCatalogSkeleton";
import { HeroBannerSection } from "@/components/sections/HeroBannerSection";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getBreadcrumbSchema,
  getCollectionPageSchema,
} from "@/lib/schema";
import API_ENDPOINTS from "@/services/api/API_ENDPOINT";
import { getData } from "@/services/api/apiService";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function CategoryShopPage({
  params,
}: PageProps) {
  const { slug } = await params;
  const categoryRes = await getData(API_ENDPOINTS.CUSTOMER.CATEGORY_BY_SLUG(slug));
  if (!categoryRes?.success || !categoryRes.data) {
    notFound();
  }
  const categoryName =
    categoryRes.data.name || categoryRes.data.categoryName || "";
  const categorySlug =
    categoryRes.data.slug || categoryRes.data.categorySlug || slug;
  const category = {
    id: categoryRes.data.id,
    name: categoryName,
    slug: categorySlug,
    description:
      categoryRes.data.description || categoryRes.data.shortDescription || "",
    image: categoryRes.data.image || categoryRes.data.desktopImage || null,
    bannerImage: categoryRes.data.bannerImage || null,
  };
  const plainDescription = category.description
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const categoryPath = `/category/${category.slug}`;
  const schemas = [
    getCollectionPageSchema({
      name: category.name,
      path: categoryPath,
      description: plainDescription || undefined,
    }),
    getBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Shop", path: "/products" },
      { name: category.name, path: categoryPath },
    ]),
  ];

  return (
    <>
      <div className="vt-banner vt-shop-hero">
        <HeroBannerSection banners={[categoryRes.data]} />
      </div>
      <JsonLd data={schemas} />
      <section className="store-catalog vt-shop vt-cards">
        <div className="container store-catalog__inner">
          {/* <div className="store-catalog__category-head">
            <h1 className="store-catalog__title">{category.name}</h1>
          </div> */}
          <Suspense fallback={<StoreCatalogSkeleton />}>
            <AllProducts
              key={category.slug}
              slug={slug}
              initialCategory={category}
            />
          </Suspense>
          <CategoryShopDescription
            name={categoryName}
            description={category.description}
          />
        </div>
      </section>
    </>
  );
}
