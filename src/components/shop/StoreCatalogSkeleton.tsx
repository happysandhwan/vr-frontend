"use client";

type StoreProductGridSkeletonProps = {
  count?: number;
};

type StoreCatalogSkeletonProps = {
  fullPage?: boolean;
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
}: StoreCatalogSkeletonProps) {
  const content = (
    <div className="store-catalog__layout" aria-busy="true">
      <div className="store-catalog__main">
        <StoreCategoryNavigationSkeleton />
        <StoreProductGridSkeleton />
      </div>
    </div>
  );

  if (!fullPage) return content;

  return (
    <section className="store-catalog" aria-busy="true">
      <div className="container store-catalog__inner">{content}</div>
    </section>
  );
}
