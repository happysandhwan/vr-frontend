import Link from "next/link";
import { FeatherEye } from "@/components/home/HomeSectionHeader";
import { CategoryCard } from "@/components/cards/CategoryCard";
import type { Category } from "@/services/categoryService";

type CategoriesPageContentProps = {
  categories: Category[];
};

export function CategoriesPageContent({
  categories,
}: CategoriesPageContentProps) {
  return (
    <section className="categories-page vt-categories-page">
      <div className="container categories-page__inner">
        <header className="vt-head vt-head--split categories-page__hero">
          <div>
            <nav className="vt-crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Categories</span>
            </nav>
            <p className="vt-eyebrow">
              <FeatherEye className="vt-eyebrow__mark" />
              Collections
            </p>
            <h1 className="vt-title categories-page__title">
              All <em>categories</em>
            </h1>
          </div>
          <div className="vt-head__aside">
            <p className="vt-head__copy categories-page__subtitle">
              Browse every collection and find the offerings that speak to your devotion.
            </p>
            <p className="categories-page__count">
              {categories.length} categor{categories.length === 1 ? "y" : "ies"}
            </p>
          </div>
        </header>

        {categories.length === 0 ? (
          <p className="categories-page__message">No categories available yet.</p>
        ) : (
          <div className="category-grid">
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
