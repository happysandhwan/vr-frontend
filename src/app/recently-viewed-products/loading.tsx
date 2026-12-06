import { SectionHeading } from "@/components/shared/SectionHeading";
import { ProductGridSkeleton } from "@/components/shared/ProductGridSkeleton";

export default function RecentlyViewedLoading() {
  return (
    <section className="section home-section home-product-section">
      <div className="container">
        <SectionHeading
          eyebrow="Recently Viewed"
          title="Recently Viewed"
          description="Take a quick look at your recent favorites"
        />
        <ProductGridSkeleton count={8} />
      </div>
    </section>
  );
}
