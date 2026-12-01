"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Grid2X2, Leaf, ShoppingBag, Sparkles } from "lucide-react";
import { API_ENDPOINTS } from "@/services/api/API_ENDPOINT";
import { getData } from "@/services/api/apiService";
import {
  type StoreCategoryOption,
  type StoreFilterState,
} from "@/components/shop/StoreFiltersSidebar";
import {
  StoreProductCard,
} from "@/components/shop/StoreProductCard";

import { StoreSortBar } from "@/components/shop/StoreSortBar";
import { StoreMobileTools } from "@/components/shop/StoreMobileTools";
import {
  buildShopQueryString,
  normalizeQueryString,
  parseShopSearchParams,
} from "@/utils/shopFilterUrl";
import { categorySlugsToExpandedIds } from "@/utils/categoryFilterHelpers";
import { Product } from "@/services/productService";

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

type CategoryApiResponse = {
  success?: boolean;
  message?: string;
  data?: {
    id: number;
    name?: string | null;
    categoryName?: string | null;
    slug?: string | null;
    categorySlug?: string | null;
    description?: string | null;
    shortDescription?: string | null;
    image?: string | null;
    categoryIcon?: string | null;
    desktopImage?: string | null;
    bannerImage?: string | null;
    parentId?: number | null;
    parent?: { id?: number | null } | null;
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

const DEFAULT_SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A to Z" },
  { value: "discount_desc", label: "Best Discount" },
];

const DEFAULT_PRICE_BOUNDS = { min: 0, max: 100000 };

function buildDefaultFilters(
  bounds: { min: number; max: number },
  overrides: Partial<StoreFilterState> = {}
): StoreFilterState {
  return {
    minPrice: bounds.min,
    maxPrice: bounds.max,
    sortBy: "newest",
    categoryIds: [],
    sectionSlugs: [],
    minRating: null,
    minDiscount: null,
    ...overrides,
  };
}

type ShopPageContentProps = {
  slug?: string;
};

export function AllProducts({
  slug,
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

  const [categories, setCategories] = useState<StoreCategoryOption[]>(
    []
  );
  const [topCategories, setTopCategories] = useState<StoreCategoryNavItem[]>([]);
  const [categoryNavError, setCategoryNavError] = useState("");
  const sortOptions = DEFAULT_SORT_OPTIONS;
  const priceBounds = DEFAULT_PRICE_BOUNDS;
  const [filters, setFilters] = useState<StoreFilterState>(() =>
    buildDefaultFilters(priceBounds, {
      ...initialUrlState.filters,
      minPrice: initialUrlState.minPrice ?? priceBounds.min,
      maxPrice: initialUrlState.maxPrice ?? priceBounds.max,
    })
  );
  const [loadedCategorySlug, setLoadedCategorySlug] = useState("");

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
    if (!pathCategorySlug) return;
    let cancelled = false;

    async function loadCategory() {
      try {
        const response = (await getData(
          API_ENDPOINTS.CUSTOMER.CATEGORY_BY_SLUG(pathCategorySlug),
          undefined,
          { auth: false }
        )) as CategoryApiResponse;

        if (cancelled) return;
        const category = response?.data;
        const categorySlug = category?.slug || category?.categorySlug;
        if (!response?.success || !category?.id || !categorySlug) {
          setError(
            response?.message ||
              "The category response did not include a valid slug."
          );
          setLoading(false);
          return;
        }

        const option: StoreCategoryOption = {
          id: category.id,
          name: category.name || category.categoryName || "",
          slug: categorySlug,
          parentId: category.parentId ?? category.parent?.id ?? null,
          description:
            category.description || category.shortDescription || "",
          image: category.image || category.desktopImage || null,
        };
        setCategories([option]);
        setFilters((current) => ({
          ...current,
          categoryIds: [category.id],
        }));
        setLoadedCategorySlug(pathCategorySlug);
        setError("");
      } catch (err: unknown) {
        if (cancelled) return;
        const message =
          err && typeof err === "object" && "message" in err
            ? String((err as { message: string }).message)
            : "Unable to load this category.";
        setError(message);
        setLoading(false);
      } finally {
        if (!cancelled) setPageNumber(1);
      }
    }

    void loadCategory();
    return () => {
      cancelled = true;
    };
  }, [pathCategorySlug]);

  useEffect(() => {
    if (isCategoryPage) return;
    let cancelled = false;

    async function loadTopCategories() {
      try {
        const query = new URLSearchParams({
          pageNumber: "1",
          pageSize: "50",
        });
        const response = (await getData(
          `${API_ENDPOINTS.CUSTOMER.CATEGORIES}?${query.toString()}`,
          undefined,
          { auth: false }
        )) as CategoryListApiResponse;

        if (!response?.success || !response.data) {
          throw new Error(response?.message || "Unable to load categories.");
        }

        if (cancelled) return;
        const rootCategories = (response.data.rows || [])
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
        setTopCategories(rootCategories);
        setCategoryNavError("");
      } catch (err: unknown) {
        if (cancelled) return;
        setCategoryNavError(
          err instanceof Error ? err.message : "Unable to load categories."
        );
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
          sortBy: filters.sortBy || "newest",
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
        if (filters.sectionSlugs.length) {
          query.set("sectionSlugs", filters.sectionSlugs.join(","));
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

  const handleFiltersChange = (next: StoreFilterState) => {
    setPageNumber(1);
    if (isCategoryPage && pathCategorySlug) {
      setFilters({
        ...next,
        categoryIds: categorySlugsToExpandedIds(
          [pathCategorySlug],
          categories
        ),
      });
      return;
    }
    setFilters(next);
  };

  const catalogBody = (
    <>
      <style dangerouslySetInnerHTML={{ __html: STORE_GRID_STYLES }} />

      <div className="store-catalog__layout">
        <div className="store-catalog__main">
          {!isCategoryPage && (
            <div className="store-category-icon-nav-wrap">
              {categoryNavError ? (
                <p className="store-category-icon-nav__error" role="alert">
                  {categoryNavError}
                </p>
              ) : (
                <nav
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
                  {topCategories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/category/${encodeURIComponent(category.slug)}`}
                      className="store-category-icon-nav__item"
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
                  ))}
                </nav>
              )}
            </div>
          )}

          <StoreMobileTools
            sortOptions={sortOptions}
            sortBy={filters.sortBy || "newest"}
            onSortChange={(sortBy) =>
              handleFiltersChange({ ...filters, sortBy })
            }
          />

          <StoreSortBar
            options={sortOptions}
            value={filters.sortBy || "newest"}
            onChange={(sortBy) =>
              handleFiltersChange({ ...filters, sortBy })
            }
          />

          {catalogLoading && products.length === 0 && (
            <div className="store-catalog__grid" aria-busy="true">
              {Array.from({ length: 8 }).map((_, index) => (
                <div className="store-skeleton-card" key={`skeleton-${index}`}>
                  <div className="store-skeleton-image store-skeleton-shimmer" />
                  <div className="store-skeleton-content">
                    <div className="store-skeleton-line store-skeleton-shimmer" />
                    <div className="store-skeleton-line store-skeleton-shimmer medium" />
                  </div>
                </div>
              ))}
            </div>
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
                className="btn btn-outline"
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
    <section className="store-catalog">
      <div className="container store-catalog__inner">{catalogBody}</div>
    </section>
  );
}
