import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { AboutUsContent } from "@/components/sections/about/AboutUsSections";
import { fetchAllCategories } from "@/services/categoryService";
import { getBreadcrumbSchema, getWebPageSchema } from "@/lib/schema";
import { getStaticPageMetadata, SEO_PAGES } from "@/lib/seo";

export const metadata: Metadata = getStaticPageMetadata("about");

export default async function AboutUsPage() {
  const { rows: categories } = await fetchAllCategories({
    pageNumber: 1,
    pageSize: 50,
  });
  const aboutPage = SEO_PAGES.about;

  return (
    <>
      <JsonLd
        data={[
          getWebPageSchema({
            name: aboutPage.title,
            path: aboutPage.path,
            description: aboutPage.description,
          }),
          getBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About Us", path: "/about-us" },
          ]),
        ]}
      />
      <AboutUsContent categories={categories} />
    </>
  );
}
