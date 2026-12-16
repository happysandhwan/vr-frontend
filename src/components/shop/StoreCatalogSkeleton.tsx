"use client";

import { SlidersHorizontal } from "lucide-react";

type StoreProductGridSkeletonProps = {
  count?: number;
};

type StoreCatalogSkeletonProps = {
  fullPage?: boolean;
  title?: string;
};

type StoreCatalogHeadingSkeletonProps = {
  fullPage?: boolean;
  title?: string;
};

export function StoreCategoryNavigationSkeleton() {
  return (
    <div className="store-category-icon-nav-wrap store-category-nav-skeleton" aria-hidden="true">
      <div className="store-category-icon-nav">
        {Array.from({ length: 9 }, (_, index) => (
          <div
            className="store-category-icon-nav__item"
            key={`category-skeleton-${index}`}
          >
            <span className="store-category-icon-nav__icon">
              <span className="store-category-nav-skeleton__icon-fill store-skeleton-shimmer" />
            </span>
            <span className="store-category-icon-nav__label">
              <span className="store-category-nav-skeleton__label store-skeleton-shimmer" />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StoreCatalogHeadingSkeleton({
  fullPage = false,
  title = "Products",
}: StoreCatalogHeadingSkeletonProps) {
  return (
    <h1
      className="vt-title vt-shop-head__title store-catalog-skeleton__title store-skeleton-shimmer"
      aria-hidden="true"
    >
      {fullPage ? (
        <>
          All <em>products</em>
        </>
      ) : (
        title
      )}
    </h1>
  );
}

export function StoreCatalogFilterSkeleton() {
  return (
    <span
      className="vt-shop-tools__filter store-catalog-skeleton__filter"
      aria-hidden="true"
    >
      <SlidersHorizontal className="store-catalog-skeleton__filter-icon" />
      <span className="store-catalog-skeleton__filter-label store-skeleton-shimmer">
        Filters
      </span>
    </span>
  );
}

export function StoreProductGridSkeleton({
  count = 8,
}: StoreProductGridSkeletonProps) {
  return (
    <div className="store-catalog__grid" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <article
          className="product-card store-product-skeleton"
          key={`product-skeleton-${index}`}
          aria-hidden="true"
        >
          <div className="image-container">
            <div className="store-product-skeleton__image store-skeleton-shimmer" />
            <span className="store-product-skeleton__badge store-skeleton-shimmer" />
            <span className="store-product-skeleton__cart store-skeleton-shimmer" />
          </div>
          <div className="content">
            <span className="store-product-skeleton__name">
              <span className="store-skeleton-line store-product-skeleton__name-line store-skeleton-shimmer" />
              <span className="store-skeleton-line medium store-product-skeleton__name-line store-skeleton-shimmer" />
            </span>
            <span className="rating store-product-skeleton__rating">
              <span className="store-product-skeleton__stars">
                {Array.from({ length: 5 }, (_, starIndex) => (
                  <span
                    className="store-skeleton-shimmer"
                    key={`product-star-${starIndex}`}
                  />
                ))}
              </span>
              <span className="store-product-skeleton__review-count store-skeleton-shimmer" />
            </span>
            <span className="price-section store-product-skeleton__price">
              <span className="prices">
                <span className="store-product-skeleton__current-price store-skeleton-shimmer" />
                <span className="store-product-skeleton__original-price store-skeleton-shimmer" />
              </span>
              <span className="store-product-skeleton__stock-status store-skeleton-shimmer" />
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}

export function StoreCatalogSkeleton({
  fullPage = false,
  title = "Products",
}: StoreCatalogSkeletonProps) {
  // Always inside the same section/container as the real catalog
  // (AllProducts), so the heading does not jump when data arrives.
  return (
    <section className="store-catalog vt-shop vt-cards" aria-busy="true">
      <div className="container">
        <header className="vt-shop-head">
          <div className="vt-shop-head__row">
            <StoreCatalogHeadingSkeleton fullPage={fullPage} title={title} />
            <StoreCategoryNavigationSkeleton />
            <div className="vt-shop-tools" aria-hidden="true">
              <StoreCatalogFilterSkeleton />
            </div>
          </div>
        </header>
        <div className="store-catalog__layout" aria-busy="true">
          <div className="store-catalog__main">
            <StoreProductGridSkeleton />
          </div>
        </div>
      </div>
    </section>
  );
}
