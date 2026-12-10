"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Grid2X2, Leaf, ShoppingBag, SlidersHorizontal, Sparkles } from "lucide-react";
import { API_ENDPOINTS } from "@/services/api/API_ENDPOINT";
import { getData } from "@/services/api/apiService";
import {
  type StoreCategoryOption,
  type StoreFilterState,
} from "@/components/shop/StoreFiltersSidebar";
import {
  StoreProductCard,
} from "@/components/shop/StoreProductCard";
import {
  StoreCategoryNavigationSkeleton,
  StoreProductGridSkeleton,
} from "@/components/shop/StoreCatalogSkeleton";

import {
  buildShopQueryString,
  normalizeQueryString,
  parseShopSearchParams,
} from "@/utils/shopFilterUrl";
import { categorySlugsToExpandedIds } from "@/utils/categoryFilterHelpers";
import { Product } from "@/services/productService";
import { FeatherEye } from "@/components/home/HomeSectionHeader";
import {
  MobileFilterSheet,
  countActiveFilters,
} from "@/components/shop/MobileFilterSheet";

const STORE_GRID_STYLES = `
.store-catalog__grid {
  display: grid !important;
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  gap: var(--gap-m) !important;
  width: 100% !important;
}
.store-catalog__grid > * {
  min-width: 0 !important;
  max-width: 100% !important;
  width: auto !important;
  flex: unset !important;
  height: 100% !important;
}
@media (max-width: 768px) {
  .store-catalog__grid {
    gap: var(--gap-s) !important;
  }
}
@media (min-width: 1024px) {
  .store-catalog__grid {
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  }
}
@media (min-width: 1280px) {
  .store-catalog__grid {
    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
  }
}
`;

type StoreProductsApiResponse = {
  success: boolean;
  message: string;
  data?: {
    rows: Product[];
    count: number;
    pageNumber: number;
    pageSize: number;
  };
};

type StoreCategoryIconOption = {
  id: number;
  name?: string | null;
  slug?: string | null;
  categoryIcon?: string | null;
  parentId?: number | null;
  parent?: { id?: number | null } | null;
};

type StoreCategoryNavItem = {
  id: number;
  name: string;
  slug: string;
  categoryIcon?: string | null;
};

type CategoryListApiResponse = {
  success?: boolean;
  message?: string;
  data?: {
    rows?: StoreCategoryIconOption[];
  };
};

let topCategoriesCache: StoreCategoryNavItem[] | null = null;
let topCategoriesRequest: Promise<StoreCategoryNavItem[]> | null = null;

function getTopCategories(): Promise<StoreCategoryNavItem[]> {
  if (topCategoriesCache !== null) {
    return Promise.resolve(topCategoriesCache);
  }

  if (!topCategoriesRequest) {
    const query = new URLSearchParams({
      pageNumber: "1",
      pageSize: "50",
    });

    topCategoriesRequest = (async () => {
      const response = (await getData(
        `${API_ENDPOINTS.CUSTOMER.CATEGORIES}?${query.toString()}`,
        undefined,
        { auth: false }
      )) as CategoryListApiResponse;

      if (!response?.success || !response.data) {
        throw new Error(response?.message || "Unable to load categories.");
      }

      const categories = (response.data.rows || [])
        .filter(
          (category) =>
            category.parentId == null && category.parent?.id == null
        )
        .filter((category) => Boolean(category.slug?.trim()))
        .map((category) => ({
          ...category,
          name: category.name?.trim() || "Category",
          slug: category.slug?.trim() || "",
        }));

      topCategoriesCache = categories;
      return categories;
    })().catch((error: unknown) => {
      topCategoriesRequest = null;
      throw error;
    });
  }

  return topCategoriesRequest;
}

const DEFAULT_PRICE_BOUNDS = { min: 0, max: 100000 };

function buildDefaultFilters(
  bounds: { min: number; max: number },
  overrides: Partial<StoreFilterState> = {}
): StoreFilterState {
  return {
    minPrice: bounds.min,
    maxPrice: bounds.max,
    categoryIds: [],
    minRating: null,
    minDiscount: null,
    ...overrides,
  };
}

type ShopPageContentProps = {
  slug?: string;
  initialCategory?: StoreCategoryOption;
};

export function AllProducts({
  slug,
  initialCategory,
}: ShopPageContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsKey = searchParams.toString();
  const initialUrlState = parseShopSearchParams(
    new URLSearchParams(searchParamsKey)
  );
  const skipUrlWriteRef = useRef(true);
  const isCategoryPage = Boolean(slug?.trim());
  const pathCategorySlug = slug?.trim().toLowerCase() || "";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(initialUrlState.search);
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 48;
  const [count, setCount] = useState(0);

  const categories = useMemo(
    () => (initialCategory ? [initialCategory] : []),
    [initialCategory]
  );
  const [topCategories, setTopCategories] = useState<StoreCategoryNavItem[]>(
    () => topCategoriesCache ?? []
  );
  const [categoryNavLoading, setCategoryNavLoading] = useState(
    () => topCategoriesCache === null
  );
  const [categoryNavError, setCategoryNavError] = useState("");
  const priceBounds = DEFAULT_PRICE_BOUNDS;
  const [filters, setFilters] = useState<StoreFilterState>(() =>
    buildDefaultFilters(priceBounds, {
      ...initialUrlState.filters,
      categoryIds: initialCategory
        ? [initialCategory.id]
        : initialUrlState.filters.categoryIds,
      minPrice: initialUrlState.minPrice ?? priceBounds.min,
      maxPrice: initialUrlState.maxPrice ?? priceBounds.max,
    })
  );
  const loadedCategorySlug =
    initialCategory?.slug.trim().toLowerCase() || "";

  const categoryReady =
    !isCategoryPage || loadedCategorySlug === pathCategorySlug;
  const catalogLoading = loading || (!categoryReady && !error);

  const applyUrlToState = useCallback(
    (
      params: URLSearchParams,
      nextCategories: StoreCategoryOption[],
      bounds: { min: number; max: number }
    ) => {
      const parsed = parseShopSearchParams(params, nextCategories);

      const pathCategoryIds =
        pathCategorySlug && nextCategories.length
          ? categorySlugsToExpandedIds([pathCategorySlug], nextCategories)
          : [];

      const nextFilters = buildDefaultFilters(bounds, {
        ...parsed.filters,
        categoryIds: isCategoryPage
          ? pathCategoryIds
          : parsed.filters.categoryIds,
        minPrice:
          parsed.minPrice != null
            ? Math.max(bounds.min, parsed.minPrice)
            : bounds.min,
        maxPrice:
          parsed.maxPrice != null
            ? Math.min(bounds.max, parsed.maxPrice)
            : bounds.max,
      });

      skipUrlWriteRef.current = true;
      setFilters(nextFilters);
      setSearch(parsed.search);
      setPageNumber(1);
    },
    [isCategoryPage, pathCategorySlug]
  );

  useEffect(() => {
    let cancelled = false;

    async function loadTopCategories() {
      try {
        const rootCategories = await getTopCategories();

        if (cancelled) return;
        setTopCategories(rootCategories);
        setCategoryNavError("");
      } catch (err: unknown) {
        if (cancelled) return;
        setCategoryNavError(
          err instanceof Error ? err.message : "Unable to load categories."
        );
      } finally {
        if (!cancelled) setCategoryNavLoading(false);
      }
    }

    void loadTopCategories();
    return () => {
      cancelled = true;
    };
  }, [isCategoryPage]);

  // Browser back/forward (and external URL changes)
  const skipFirstUrlSyncRef = useRef(true);
  useEffect(() => {
    if (!categoryReady) return;
    if (skipFirstUrlSyncRef.current) {
      skipFirstUrlSyncRef.current = false;
      return;
    }
    applyUrlToState(
      new URLSearchParams(searchParamsKey),
      categories,
      priceBounds
    );
  }, [
    searchParamsKey,
    categoryReady,
    categories,
    priceBounds,
    applyUrlToState,
  ]);

  // Sync state → URL
  useEffect(() => {
    if (!categoryReady) return;
    if (skipUrlWriteRef.current) {
      skipUrlWriteRef.current = false;
      const initialParams = new URLSearchParams(searchParamsKey);
      if (initialParams.has("sortBy") || initialParams.has("sort")) {
        initialParams.delete("sortBy");
        initialParams.delete("sort");
        const cleanedQuery = normalizeQueryString(initialParams.toString());
        router.replace(
          cleanedQuery ? `${pathname}?${cleanedQuery}` : pathname,
          { scroll: false }
        );
      }
      return;
    }

    const nextQuery = buildShopQueryString({
      filters,
      search,
      pageNumber: 1,
      priceBounds,
      categories,
      omitCategory: isCategoryPage,
    });
    const currentQuery = normalizeQueryString(searchParamsKey);
    const normalizedNext = normalizeQueryString(nextQuery);

    if (normalizedNext === currentQuery) return;

    const href = normalizedNext ? `${pathname}?${normalizedNext}` : pathname;
    router.replace(href, { scroll: false });
  }, [
    filters,
    search,
    priceBounds,
    categories,
    categoryReady,
    pathname,
    router,
    searchParamsKey,
    isCategoryPage,
  ]);

  const fetchStoreProducts = useCallback(
    async (page: number, append: boolean) => {
      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }
        setError("");

        const query = new URLSearchParams({
          pageNumber: String(page),
          pageSize: String(pageSize),
        });

        const priceFilterActive =
          filters.minPrice > priceBounds.min ||
          filters.maxPrice < priceBounds.max;
        if (priceFilterActive) {
          query.set("minPrice", String(filters.minPrice));
          query.set("maxPrice", String(filters.maxPrice));
        }

        if (search.trim()) query.set("search", search.trim());
        const categoryIds = isCategoryPage
          ? categoryReady
            ? filters.categoryIds
            : []
          : parseShopSearchParams(
              new URLSearchParams(searchParamsKey),
              categories
            ).filters.categoryIds;
        if (categoryIds.length) {
          query.set("categoryIds", categoryIds.join(","));
        }
        if (filters.minRating) {
          query.set("minRating", String(filters.minRating));
        }
        if (filters.minDiscount) {
          query.set("minDiscount", String(filters.minDiscount));
        }

        const response = (await getData(
          `${API_ENDPOINTS.CUSTOMER.ALL_PRODUCTS}?${query.toString()}`,
          undefined,
          { auth: false }
        )) as StoreProductsApiResponse;

        if (!response?.success || !response.data) {
          if (!append) {
            setProducts([]);
            setCount(0);
          }
          setError(response?.message || "Failed to load store products.");
          return;
        }

        const rows = response.data.rows || [];
        setCount(response.data.count || 0);
        setProducts((prev) => (append ? [...prev, ...rows] : rows));
      } catch (err: unknown) {
        if (!append) {
          setProducts([]);
          setCount(0);
        }
        const message =
          err && typeof err === "object" && "message" in err
            ? String((err as { message: string }).message)
            : "Unable to fetch products. Please try again.";
        setError(message);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [
      pageSize,
      search,
      filters,
      priceBounds.min,
      priceBounds.max,
      isCategoryPage,
      categoryReady,
      searchParamsKey,
      categories,
    ]
  );

  useEffect(() => {
    if (!categoryReady) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) {
        void fetchStoreProducts(1, false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [categoryReady, fetchStoreProducts]);

  const hasMore = products.length < count;
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const activeFilterCount = countActiveFilters(filters, priceBounds);
  const closeFilterSheet = useCallback(() => setFilterSheetOpen(false), []);
  const applySheetFilters = useCallback(
    (next: Pick<StoreFilterState, "minPrice" | "maxPrice" | "minRating" | "minDiscount">) => {
      setFilters((current) => ({ ...current, ...next }));
      setPageNumber(1);
    },
    []
  );
  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/");
  };

  // Keep the active category chip visible inside the horizontal chip rail
  // (horizontal scroll of the rail only; the page itself does not move).
  const categoryNavRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = categoryNavRef.current;
    const active = nav?.querySelector<HTMLElement>(".is-active");
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    const target = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
    nav.scrollLeft = Math.max(0, target);
  }, [pathCategorySlug, categoryNavLoading, topCategories.length]);
  const categoryTitle = initialCategory?.name?.trim() || "Products";
  const hasSearch = Boolean(search.trim());
  const emptyStateHref = hasSearch
    ? pathname
    : isCategoryPage
      ? "/products"
      : "/";
  const emptyStateAction = hasSearch
    ? "Clear search"
    : isCategoryPage
      ? "Browse all products"
      : "Back to home";

  const handleLoadMore = () => {
    if (loading || loadingMore || !hasMore) return;
    const nextPage = pageNumber + 1;
    setPageNumber(nextPage);
    fetchStoreProducts(nextPage, true);
  };

  const catalogBody = (
    <>
      <style dangerouslySetInnerHTML={{ __html: STORE_GRID_STYLES }} />

      <header className="vt-shop-head">
        <nav className="vt-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          {isCategoryPage ? (
            <>
              <Link href="/products">Shop</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{categoryTitle}</span>
            </>
          ) : (
            <span aria-current="page">Shop</span>
          )}
        </nav>
        <div className="vt-shop-head__row">
          <div>
            <p className="vt-eyebrow">
              <FeatherEye className="vt-eyebrow__mark" />
              {isCategoryPage ? "Shop by category" : "The pantry"}
            </p>
            <h1 className="vt-title vt-shop-head__title">
              {isCategoryPage ? (
                categoryTitle
              ) : (
                <>
                  All <em>products</em>
                </>
              )}
            </h1>
          </div>
          <p className="vt-shop-head__count" aria-live="polite">
            {catalogLoading && products.length === 0
              ? "Loading products…"
              : count > 0
                ? `Showing ${products.length} of ${count} ${count === 1 ? "product" : "products"}`
                : null}
          </p>
        </div>
        <div className="vt-shop-tools">
          <button type="button" className="vt-shop-tools__back" onClick={goBack} aria-label="Go back">
            <ArrowLeft aria-hidden />
          </button>
          <p className="vt-shop-tools__count" aria-hidden>
            {catalogLoading && products.length === 0
              ? "Loading…"
              : `${count} ${count === 1 ? "item" : "items"}`}
          </p>
          <button
            type="button"
            className={`vt-shop-tools__filter${activeFilterCount ? " is-active" : ""}`}
            onClick={() => setFilterSheetOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={filterSheetOpen}
          >
            <SlidersHorizontal aria-hidden />
            Filters
            {activeFilterCount ? (
              <span className="vt-shop-tools__badge">{activeFilterCount}</span>
            ) : null}
          </button>
        </div>
        {hasSearch ? (
          <p className="vt-shop-head__search">
            Results for <strong>&ldquo;{search.trim()}&rdquo;</strong>
            <Link href={pathname}>Clear search</Link>
          </p>
        ) : null}
      </header>

      <MobileFilterSheet
        open={filterSheetOpen}
        onClose={closeFilterSheet}
        value={filters}
        priceBounds={priceBounds}
        onApply={applySheetFilters}
      />

      <div className="store-catalog__layout">
        <div className="store-catalog__main">
          <div className="store-category-icon-nav-wrap">
            {categoryNavError ? (
              <p className="store-category-icon-nav__error" role="alert">
                {categoryNavError}
              </p>
            ) : categoryNavLoading ? (
              <StoreCategoryNavigationSkeleton />
            ) : (
              <nav
                ref={categoryNavRef}
                className="store-category-icon-nav"
                aria-label="Browse product categories"
              >
                <Link
                  href="/products"
                  className={`store-category-icon-nav__item${filters.categoryIds.length === 0 ? " is-active" : ""}`}
                  aria-current={filters.categoryIds.length === 0 ? "page" : undefined}
                >
                  <span className="store-category-icon-nav__icon">
                    <Grid2X2 size={21} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <span className="store-category-icon-nav__label">
                    All Products
                  </span>
                </Link>
                {topCategories.map((category) => {
                  const isActive =
                    category.slug.trim().toLowerCase() === pathCategorySlug;

                  return (
                    <Link
                      key={category.id}
                      href={`/category/${encodeURIComponent(category.slug)}`}
                      className={`store-category-icon-nav__item${isActive ? " is-active" : ""}`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <span className="store-category-icon-nav__icon">
                        {category.categoryIcon ? (
                          <Image
                            src={category.categoryIcon}
                            alt=""
                            fill
                            sizes="48px"
                          />
                        ) : (
                          <Leaf
                            size={21}
                            strokeWidth={1.6}
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <span className="store-category-icon-nav__label">
                        {category.name}
                      </span>
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>

          {catalogLoading && products.length === 0 && (
            <StoreProductGridSkeleton />
          )}

          {!catalogLoading && error && products.length === 0 && (
            <p className="store-page__message store-page__message--error">
              {error}
            </p>
          )}

          {!catalogLoading && !error && products.length === 0 && (
            <section
              className="store-empty-state"
              role="status"
              aria-labelledby="store-empty-state-title"
            >
              <div className="store-empty-state__icon" aria-hidden="true">
                <ShoppingBag size={27} strokeWidth={1.6} />
                <Sparkles
                  className="store-empty-state__sparkle"
                  size={17}
                  strokeWidth={1.7}
                />
              </div>
              <p className="store-empty-state__eyebrow">
                {hasSearch
                  ? "Search results"
                  : isCategoryPage
                    ? "Category collection"
                    : "Product collection"}
              </p>
              <h2 id="store-empty-state-title">
                {hasSearch ? "No matching products" : "No products found"}
              </h2>
              <p className="store-empty-state__description">
                {hasSearch
                  ? "We couldn't find products for that search. Try another term or clear your search to see the full collection."
                  : isCategoryPage
                    ? "This collection is empty right now. Browse all products to discover something new."
                    : "There are no products to show right now. Visit the home page to explore our featured collections."}
              </p>
              <Link className="store-empty-state__action" href={emptyStateHref}>
                {emptyStateAction}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </section>
          )}

          {products.length > 0 && (
            <div className="store-catalog__grid">
              {products.map((item) => (
                <StoreProductCard
                  key={`${item.productId}-${item.variantId}`}
                  product={item}
                />
              ))}
            </div>
          )}

          {hasMore && products.length > 0 && (
            <div className="store-page__load-more">
              <button
                type="button"
                className="btn btn-outline vt-button vt-button--ghost"
                onClick={handleLoadMore}
                disabled={catalogLoading || loadingMore}
              >
                {loadingMore ? "Loading…" : "Load More"}
              </button>
            </div>
          )}
        </div>
      </div>

    </>
  );

  if (isCategoryPage) {
    return catalogBody;
  }

  return (
    <section className="store-catalog vt-shop vt-cards">
      <div className="container store-catalog__inner">{catalogBody}</div>
    </section>
  );
}
