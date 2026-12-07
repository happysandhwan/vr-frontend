import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/cards/ProductCard";
import { HomeSectionSlider } from "@/components/shared/HomeSectionSlider";
import { FeatherEye } from "./HomeSectionHeader";
import type { HomeProduct } from "./homeData";

export function HomeBestSellers({ products }: { products: HomeProduct[] }) {
  if (products.length === 0) return null;

  const categories = Array.from(
    new Set(products.map((product) => product.categoryLabel).filter(Boolean)),
  );

  return (
    <section className="vt-section vt-bestsellers" aria-labelledby="vt-bestsellers-title">
      <div className="container vt-bestsellers__layout">
        <div className="vt-bestsellers__lead">
          <p className="vt-eyebrow vt-eyebrow--on-dark">
            <FeatherEye className="vt-eyebrow__mark" />
            Customer favourites
          </p>
          <h2 id="vt-bestsellers-title" className="vt-title vt-title--on-dark">
            Best <em>sellers</em>
          </h2>
          <p className="vt-bestsellers__copy">
            The groceries, spices, snacks and everyday essentials loved by our
            customers.
          </p>
          {categories.length > 0 ? (
            <ul className="vt-bestsellers__tags" aria-label="Categories in this list">
              {categories.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          ) : null}
          <Link href="/products" className="vt-button vt-button--gold">
            Shop all products
            <ArrowRight size={16} strokeWidth={1.9} aria-hidden="true" />
          </Link>
        </div>

        <div className="vt-bestsellers__rail">
          <HomeSectionSlider label="Best sellers" className="vt-rail">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </HomeSectionSlider>
        </div>
      </div>
    </section>
  );
}
