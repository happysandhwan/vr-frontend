"use client";

import type { ReactNode } from "react";
import { HeroBannerSection } from "@/components/sections/HeroBannerSection";
import StoreCatalogLayout, {
  useHeroBannerContext,
} from "@/components/layout/StoreCatalogLayout";

function LayoutHeroBanner() {
  const { banners } = useHeroBannerContext();
  return (
    <div className="vt-banner vt-shop-hero">
      <HeroBannerSection banners={banners} />
    </div>
  );
}

export default function StoreAndCategoryFlowLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <StoreCatalogLayout>
      <LayoutHeroBanner />
      {children}
    </StoreCatalogLayout>
  );
}
