"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  LocateFixed,
  MapPin,
  Minus,
  Plus,
  RefreshCw,
  Repeat2,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  XCircle,
} from "lucide-react";
import ProductImageGallery from "@/components/product/ProductImageGallery";
import GroupedVariantPicker, { getUnitPrice } from "@/components/product/GroupedVariantPicker";
import { ProductPurchaseDock } from "@/components/product/ProductPurchaseDock";
import ProductPriceBlock from "@/components/product/ProductPriceBlock";
import { ProductCouponBanner } from "@/components/product/ProductCouponBanner";
import { ProductCertificates } from "@/components/product/ProductCertificates";
import type { ProductCertificate } from "@/components/product/productCertificate";
import type { ProductVariantView } from "@/components/product/productApi";
import type { WebsiteCoupon } from "@/services/couponService";
import {
  buildAttributeGroups,
  findVariantBySlug,
  hasVariantOptionGroups,
  replaceProductVariantInUrl,
  resolveInitialVariant,
} from "@/components/product/productVariantUtils";
import { fetchWebsiteCart } from "@/services/redux/slices/cartSlice";
import { addOrUpdateCartItem } from "@/services/cartService";
import { trackRecentlyViewedProduct } from "@/services/recentlyViewedService";
import { useRouter } from "next/navigation";
import { getData } from "@/services/api/apiService";
import { API_ENDPOINTS } from "@/services/api/API_ENDPOINT";
import {
  ga4ItemsValue,
  toGa4Item,
  trackEcommerceEvent,
} from "@/lib/analytics";

export type ProductAttributeView = {
  id: number;
  name: string;
  value: string;
};

export type ProductDetailView = {
  id: number;
  title: string;
  slug: string;
  shortDescription: string;
  brandName?: string | null;
  categoryName?: string | null;
  baseImages: string[];
  attributes: ProductAttributeView[];
  variants: ProductVariantView[];
  rating: number;
  reviewCount: number;
  availableCoupons?: WebsiteCoupon[];
  certificates?: ProductCertificate[];
};

type Props = {
  product: ProductDetailView;
  fallbackImages?: string[];
  initialVariantSlug?: string | null;
};

type DeliveryStatus = {
  serviceable: boolean;
  pincode: string;
  shippingFee: number;
  freeShipping: boolean;
  codAvailable: boolean;
  prepaidAvailable: boolean;
  codShippingFee?: number;
  codShippingError?: string;
  estimatedDeliveryDate?: string | null;
  city?: string | null;
  message: string;
};

function formatInr(value: number | null | undefined) {
  const rounded = Number.isFinite(Number(value)) ? Number(value) : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rounded);
}

function getVariantSlugFromWindow(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("variant");
}

export default function ProductDetail({
  product,
  fallbackImages = [],
  initialVariantSlug = null,
}: Props) {
  const router = useRouter();
  const dispatch = useDispatch();

  const attributeGroups = useMemo(
    () => buildAttributeGroups(product.variants),
    [product.variants]
  );

  const showVariantPicker = useMemo(
    () => hasVariantOptionGroups(product.variants),
    [product.variants]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(() => {
    const initial = resolveInitialVariant(product.variants, {
      variantSlug: getVariantSlugFromWindow() ?? initialVariantSlug,
    });
    return initial?.id ?? product.variants[0]?.id ?? null;
  });
  const lastViewedVariantRef = useRef<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [pincode, setPincode] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState<DeliveryStatus | null>(null);
  const [deliveryMessage, setDeliveryMessage] = useState<string>("");
  const [deliveryMode, setDeliveryMode] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [locationLoading, setLocationLoading] = useState(false);

  const selectedVariant = useMemo(() => {
    if (selectedVariantId) {
      const matched = product.variants.find((variant) => variant.id === selectedVariantId);
      if (matched) return matched;
    }

    return product.variants[0] ?? null;
  }, [product.variants, selectedVariantId]);

  const getSelectedVariantPrice = useCallback(() => {
    const price =
      Number(selectedVariant?.pricing?.finalPrice ?? selectedVariant?.pricing?.sellingPrice ?? selectedVariant?.price ?? 0) || 0;
    return Number.isFinite(price) ? price : 0;
  }, [selectedVariant]);

  const checkDelivery = useCallback(
    async (pinOverride?: string) => {
      const normalizedPin = (pinOverride ?? pincode ?? "").replace(/\D/g, "").slice(0, 6);
      if (!/^\d{6}$/.test(normalizedPin)) {
        setDeliveryStatus(null);
        setDeliveryMode("error");
        setDeliveryMessage("Please enter a valid 6-digit Indian PIN code.");
        return;
      }

      const amount = getSelectedVariantPrice();
      const weight = Number(selectedVariant?.packageWeightGrams ?? 0) || 0;
      const packageHeightCm = Number(selectedVariant?.packageHeightCm ?? 0) || 0;
      const packageWidthCm = Number(selectedVariant?.packageWidthCm ?? 0) || 0;
      const packageLengthCm = Number(selectedVariant?.packageLengthCm ?? 0) || 0;

      setDeliveryMode("loading");
      setDeliveryMessage("");
      setPincode(normalizedPin);

      try {
        const getQuote = async (paymentMode: "Pre-paid" | "COD") => {
          const response = (await getData(API_ENDPOINTS.SHIPPING.CHECK_PIN, {
            pincode: normalizedPin,
            subtotal: amount,
            weightGrams: weight,
            packageHeightCm,
            packageWidthCm,
            packageLengthCm,
            variantId: selectedVariant?.id,
            paymentMode,
          })) as { success?: boolean; message?: string; data?: DeliveryStatus };

          if (response?.success === false || (!response?.data && response?.message)) {
            throw new Error(
              response?.message || "Unable to check delivery availability",
            );
          }

          return response?.data ?? null;
        };

        const status = await getQuote("Pre-paid");
        if (!status) {
          throw new Error("Unable to check delivery availability");
        }
        let codShippingFee: number | undefined;
        let codShippingError: string | undefined;
        if (status.serviceable && status.codAvailable) {
          try {
            const codStatus = await getQuote("COD");
            if (codStatus?.serviceable) {
              codShippingFee = codStatus.freeShipping ? 0 : codStatus.shippingFee;
            } else {
              codShippingError =
                codStatus?.message || "COD shipping rate is unavailable.";
            }
          } catch (error) {
            codShippingError =
              error instanceof Error
                ? error.message
                : "COD shipping rate is unavailable.";
          }
        }
        setDeliveryStatus({ ...status, codShippingFee, codShippingError });
        setDeliveryMode(status.serviceable ? "success" : "error");
        setDeliveryMessage(
          status?.message ||
          (status && status.serviceable
            ? `Delivery available to ${normalizedPin}`
            : `Delivery is unavailable for ${normalizedPin}.`)
        );
      } catch (error) {
        setDeliveryStatus(null);
        setDeliveryMode("error");
        setDeliveryMessage(
          error instanceof Error
            ? error.message
            : "Unable to check delivery availability right now."
        );
      }
    },
    [getSelectedVariantPrice, pincode, selectedVariant]
  );

  const handleUseMyLocation = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setDeliveryMode("error");
      setDeliveryMessage("This browser cannot access your location. Please enter the PIN code manually.");
      return;
    }

    setLocationLoading(true);
    setDeliveryMessage("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const response = (await getData(API_ENDPOINTS.SHIPPING.REVERSE_GEOCODE, {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })) as { success?: boolean; message?: string; data?: { pincode?: string | null; message?: string } };

          const pincodeFromLocation = response?.data?.pincode ?? null;

          if (!pincodeFromLocation) {
            setDeliveryStatus(null);
            setDeliveryMode("error");
            setDeliveryMessage(
              response?.data?.message ||
              response?.message ||
              "We could not find a postal code for your current location. Please enter the PIN code manually."
            );
            return;
          }

          const confirmed = window.confirm(
            `Current location appears to be in PIN code ${pincodeFromLocation}. Please confirm this is your delivery PIN code.`
          );

          if (!confirmed) {
            setPincode(pincodeFromLocation);
            setDeliveryMode("error");
            setDeliveryMessage("Please confirm the PIN code before continuing.");
            return;
          }

          await checkDelivery(pincodeFromLocation);
        } catch (error) {
          setDeliveryStatus(null);
          setDeliveryMode("error");
          setDeliveryMessage(
            error instanceof Error
              ? error.message
              : "We could not use your current location. Please enter the PIN code manually."
          );
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        setLocationLoading(false);
        setDeliveryStatus(null);
        setDeliveryMode("error");

        const message =
          error.code === 1
            ? "Location permission was denied. Please enter your PIN code manually."
            : error.code === 2
              ? "Location is currently unavailable. Please enter your PIN code manually."
              : error.code === 3
                ? "Location request timed out. Please enter your PIN code manually."
                : "Unable to access your location. Please enter your PIN code manually.";

        setDeliveryMessage(message);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, [checkDelivery]);

  const selectVariant = useCallback(
    (variant: ProductVariantView) => {
      setSelectedVariantId(variant.id);
      setQuantity(1);

      if (variant.slug) {
        replaceProductVariantInUrl(product.slug, variant.slug);
      }
    },
    [product.slug]
  );

  useEffect(() => {
    const syncFromUrl = () => {
      const slug = getVariantSlugFromWindow();
      const matched = slug
        ? findVariantBySlug(product.variants, slug)
        : product.variants[0] ?? null;

      if (matched) {
        setSelectedVariantId(matched.id);
      }
    };

    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [product.variants]);

  useEffect(() => {
    document.body.classList.add("has-pdp-cta-bar");
    return () => document.body.classList.remove("has-pdp-cta-bar");
  }, []);

  useEffect(() => {
    if (!product.id) return;
    // Avoid duplicate POSTs under React Strict Mode remounts.
    const timer = window.setTimeout(() => {
      void trackRecentlyViewedProduct(product.id);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [product.id]);

  const handleAddToCart = async () => {
    if (!selectedVariant || isAdding) return;

    try {
      setIsAdding(true);
      await addOrUpdateCartItem(selectedVariant.id, quantity);
      const item = toGa4Item({
        id: selectedVariant.id,
        name: displayTitle,
        price: getSelectedVariantPrice(),
        quantity,
        category: product.categoryName,
        variant: selectedVariant.name,
      });
      if (item) {
        trackEcommerceEvent("add_to_cart", {
          currency: "INR",
          value: ga4ItemsValue([item]),
          items: [item],
        });
      }
      // @ts-expect-error Redux thunk dispatch typing is not inferred here.
      dispatch(fetchWebsiteCart());
      setAddedFlash(true);
      window.setTimeout(() => setAddedFlash(false), 1600);
    } catch (error) {
      console.error("Unable to add product to cart", error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!selectedVariant || isAdding) return;

    try {
      setIsAdding(true);
      await addOrUpdateCartItem(selectedVariant.id, quantity);
      const item = toGa4Item({
        id: selectedVariant.id,
        name: displayTitle,
        price: getSelectedVariantPrice(),
        quantity,
        category: product.categoryName,
        variant: selectedVariant.name,
      });
      if (item) {
        trackEcommerceEvent("add_to_cart", {
          currency: "INR",
          value: ga4ItemsValue([item]),
          items: [item],
        });
      }
      // @ts-expect-error Redux thunk dispatch typing is not inferred here.
      dispatch(fetchWebsiteCart());
      router.push("/checkout");
    } catch (error) {
      console.error("Unable to start checkout", error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    const shareData = {
      title: displayTitle,
      text: `Check out ${displayTitle}`,
      url,
    };

    try {
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          setShareStatus("Product shared.");
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }
        }
      }

      try {
        await navigator.clipboard.writeText(url);
      } catch {
        const input = document.createElement("textarea");
        input.value = url;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        let copied = false;
        try {
          input.select();
          copied = document.execCommand("copy");
        } finally {
          input.remove();
        }
        if (!copied) {
          throw new Error("Clipboard copy was not successful.");
        }
      }

      setShareStatus("Product link copied.");
    } catch (error) {
      console.error("Unable to share product link", error);
      setShareStatus("Unable to share the product link. Please copy it from the address bar.");
    }
  };

  const handleVariantSelect = (variant: ProductVariantView) => {
    selectVariant(variant);
  };

  const selectedImages =
    (selectedVariant?.images?.length ? selectedVariant.images : product.baseImages).length > 0
      ? selectedVariant?.images?.length
        ? selectedVariant.images
        : product.baseImages
      : fallbackImages;
  const displayImages = selectedImages.length > 0 ? selectedImages : fallbackImages;
  const selectedStock = selectedVariant?.stock ?? null;
  const inStock =
    typeof selectedStock === "number" ? selectedStock > 0 : product.variants.length === 0;

  const variantDescription = useMemo(() => {
    const html = selectedVariant?.description?.trim() || "";
    // Editors often save an empty "<p></p>": treat markup with no text or media as empty.
    const hasContent =
      /<(img|video|iframe|table)\b/i.test(html) ||
      html.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").trim().length > 0;
    // Pasted copy often joins every word with &nbsp;, which makes the whole
    // paragraph one unbreakable word that wraps mid-word on narrow screens.
    return hasContent ? html.replace(/&nbsp;|\u00a0/gi, " ") : "";
  }, [selectedVariant?.description]);

  const displayTitle = useMemo(() => {
    const productName = product.title.trim();
    const variantName = selectedVariant?.name?.trim();

    if (!variantName) {
      return productName;
    }

    if (variantName.toLowerCase() === productName.toLowerCase()) {
      return productName;
    }

    return `${productName} ${variantName}`;
  }, [product.title, selectedVariant?.name]);

  const analyticsVariantId = selectedVariant?.id ?? null;
  const analyticsVariantName = selectedVariant?.name ?? null;
  const analyticsVariantPriceValue = Number(
    selectedVariant?.pricing?.finalPrice ??
      selectedVariant?.pricing?.sellingPrice ??
      selectedVariant?.price ??
      0,
  );
  const analyticsVariantPrice = Number.isFinite(analyticsVariantPriceValue)
    ? analyticsVariantPriceValue
    : 0;

  useEffect(() => {
    if (!analyticsVariantId) return;
    const viewKey = `${product.id}:${analyticsVariantId}`;
    if (lastViewedVariantRef.current === viewKey) return;
    const item = toGa4Item({
      id: analyticsVariantId,
      name: displayTitle,
      price: analyticsVariantPrice,
      quantity: 1,
      category: product.categoryName,
      variant: analyticsVariantName,
    });
    if (!item) return;
    lastViewedVariantRef.current = viewKey;
    trackEcommerceEvent("view_item", {
      currency: "INR",
      value: ga4ItemsValue([item]),
      items: [item],
    });
  }, [
    analyticsVariantId,
    analyticsVariantName,
    analyticsVariantPrice,
    displayTitle,
    product.id,
    product.categoryName,
  ]);

  const shortCopy = product.shortDescription
    ?.replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim() || "";

  return (
    <div className="product-detail-grid">
      <div className="product-detail-image">
        <ProductImageGallery
          images={displayImages}
          alt={displayTitle}
        />
      </div>

      <div className="product-detail-panel">
        <div className="product-detail-meta-row">
          <div className="product-detail-meta-chips">
            {product.categoryName && (
              <span className="product-detail-chip product-detail-chip--olive">
                {product.categoryName}
              </span>
            )}
            {product.brandName && (
              <span className="product-detail-chip product-detail-chip--saffron">
                {product.brandName}
              </span>
            )}
          </div>
          <button
            type="button"
            className="product-share-button"
            onClick={() => void handleShare()}
            aria-label="Share this product"
          >
            <Share2 size={17} aria-hidden="true" />
            <span>Share</span>
          </button>
        </div>

        <div className="product-detail-title-row">
          <h1 className="product-detail-title">{displayTitle}</h1>
        </div>
        {shareStatus && (
          <p className="product-share-status" role="status" aria-live="polite">
            {shareStatus}
          </p>
        )}

        {(product.rating > 0 || product.reviewCount > 0) && (
          <div className="product-detail-rating-row">
            <div className="product-detail-stars" aria-label={`Rated ${product.rating} out of 5`}>
              {[...Array(5)].map((_, index) => (
                <Star
                  key={index}
                  size={14}
                  className={
                    index < Math.round(product.rating)
                      ? "product-detail-star active"
                      : "product-detail-star"
                  }
                  fill={index < Math.round(product.rating) ? "currentColor" : "none"}
                />
              ))}
            </div>
            {product.rating > 0 && (
              <span className="product-detail-rating-value">{product.rating.toFixed(1)}</span>
            )}
            {product.reviewCount > 0 && (
              <span className="product-detail-rating-count">({product.reviewCount} reviews)</span>
            )}
          </div>
        )}

        {shortCopy && <p className="product-detail-subtitle">{shortCopy}</p>}

        {selectedVariant && (
          <ProductPriceBlock
            pricing={selectedVariant.pricing}
            inStock={inStock}
          />
        )}

        {showVariantPicker && (
          <GroupedVariantPicker
            variants={product.variants}
            attributeGroups={attributeGroups}
            selectedVariantId={selectedVariantId}
            onSelectVariant={handleVariantSelect}
          />
        )}

        <section className="vt-deliver" aria-labelledby="vt-deliver-title">
          <div className="vt-deliver__head">
            <h2 className="vt-deliver__title" id="vt-deliver-title">
              <Truck size={17} aria-hidden="true" />
              Check delivery
            </h2>
            <button
              type="button"
              disabled={locationLoading}
              onClick={() => void handleUseMyLocation()}
              className="vt-deliver__locate"
            >
              <LocateFixed size={14} aria-hidden="true" />
              <span>{locationLoading ? "Locating…" : "Use my location"}</span>
            </button>
          </div>

          <form
            className="vt-deliver__field"
            onSubmit={(event) => {
              event.preventDefault();
              if (deliveryMode !== "loading") void checkDelivery();
            }}
          >
            <MapPin size={17} className="vt-deliver__pin" aria-hidden="true" />
            <input
              type="text"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={6}
              placeholder="Enter PIN code"
              value={pincode}
              onChange={(event) => setPincode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              aria-label="PIN code"
              className="vt-deliver__input"
            />
            <button
              type="submit"
              disabled={deliveryMode === "loading"}
              className="vt-deliver__check"
            >
              {deliveryMode === "loading" ? "Checking…" : "Check"}
            </button>
          </form>

          {/* The result card already says it all; keep the line for progress/errors. */}
          {deliveryMode === "loading" ? (
            <p role="status" aria-live="polite" className="vt-deliver__message">
              <Loader2 size={15} className="vt-deliver__spinner" aria-hidden="true" />
              Checking delivery for {pincode}…
            </p>
          ) : deliveryMessage && (deliveryMode === "error" || !deliveryStatus) ? (
            <p
              role="status"
              aria-live="polite"
              className={`vt-deliver__message${deliveryMode === "error" ? " is-error" : ""}`}
            >
              {deliveryMode === "error" ? <AlertCircle size={15} aria-hidden="true" /> : null}
              {deliveryMessage}
            </p>
          ) : null}

          {deliveryStatus && (
            <div
              className={`vt-deliver__result${deliveryStatus.serviceable ? " is-ok" : " is-no"}`}
            >
              <p className="vt-deliver__verdict">
                {deliveryStatus.serviceable ? (
                  <CheckCircle2 size={16} aria-hidden="true" />
                ) : (
                  <XCircle size={16} aria-hidden="true" />
                )}
                {deliveryStatus.serviceable
                  ? "Delivery available to this PIN code"
                  : "Delivery unavailable for this PIN code"}
              </p>
              <dl className="vt-deliver__facts">
                {deliveryStatus.estimatedDeliveryDate && (
                  <div>
                    <dt>Estimated delivery</dt>
                    <dd>{deliveryStatus.estimatedDeliveryDate}</dd>
                  </div>
                )}
                <div>
                  <dt>Pre-paid shipping</dt>
                  <dd>{deliveryStatus.freeShipping ? "Free" : formatInr(deliveryStatus.shippingFee)}</dd>
                </div>
                <div>
                  <dt>Cash on delivery</dt>
                  <dd>{deliveryStatus.codAvailable ? "Available" : "Not available"}</dd>
                </div>
                {deliveryStatus.codAvailable && (
                  <div>
                    <dt>COD shipping</dt>
                    <dd>
                      {deliveryStatus.codShippingFee !== undefined
                        ? formatInr(deliveryStatus.codShippingFee)
                        : deliveryStatus.codShippingError || "Checking…"}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </section>

        <div className="product-action-row">
          <div className="product-quantity-stepper" aria-label="Quantity">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1 || !inStock}
              className="product-quantity-button"
              aria-label="Decrease quantity"
            >
              <Minus size={16} strokeWidth={2.25} aria-hidden="true" />
            </button>
            <input
              type="number"
              min="1"
              max={selectedVariant?.stock ?? 100}
              value={quantity}
              onChange={(event) =>
                setQuantity(Math.max(1, parseInt(event.target.value, 10) || 1))
              }
              disabled={!inStock}
              className="product-quantity-input"
              aria-label="Quantity"
            />
            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              disabled={
                !inStock ||
                (selectedVariant?.stock ? quantity >= selectedVariant.stock : false)
              }
              className="product-quantity-button"
              aria-label="Increase quantity"
            >
              <Plus size={16} strokeWidth={2.25} aria-hidden="true" />
            </button>
          </div>

          <div className="product-cta-bar">
            <button
              type="button"
              className={`btn btn-primary btn-lg product-cta-button${addedFlash ? " is-added" : ""
                }`}
              disabled={!inStock || !selectedVariant || isAdding}
              onClick={handleAddToCart}
            >
              <ShoppingBag size={18} strokeWidth={1.9} aria-hidden="true" />
              {isAdding ? "Adding…" : addedFlash ? "Added to Cart" : inStock ? "Add to Cart" : "Unavailable"}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-lg product-cta-button product-cta-button--secondary"
              disabled={!inStock || !selectedVariant || isAdding}
              onClick={handleBuyNow}
            >
              Buy Now
              <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        <ProductCouponBanner
          coupons={product.availableCoupons ?? []}
          variantId={selectedVariant?.id ?? null}
          analyticsItem={{
            id: selectedVariant?.id,
            name: displayTitle,
            price: getSelectedVariantPrice(),
            category: product.categoryName,
            variant: selectedVariant?.name,
          }}
        />

        <ul className="product-trust-row" aria-label="Purchase benefits">
          <li>
            <ShieldCheck size={16} aria-hidden="true" />
            <span>Secure Payment</span>
          </li>
          <li>
            <RefreshCw size={16} aria-hidden="true" />
            <span>48-Hour Damage Claims</span>
          </li>
          <li>
            <Repeat2 size={16} aria-hidden="true" />
            <span>Easy Replacement</span>
          </li>
        </ul>

        <ProductCertificates certificates={product.certificates ?? []} />

        {variantDescription && (


          <div className="product-specs-card product-description-card">
            <div className="product-variation-head product-description-card__header">
              <Sparkles size={15} color="var(--vr-forest)" aria-hidden="true" />
              <h3 className="product-variation-title">Variant details</h3>
            </div>
            <div
              className="product-copy-content product-description-card__body rich-html"
              dangerouslySetInnerHTML={{ __html: variantDescription }}
            />
          </div>
        )}
      </div>
      <ProductPurchaseDock
        title={displayTitle}
        variantLabel={selectedVariant?.name ?? null}
        image={displayImages[0] ?? null}
        price={getSelectedVariantPrice()}
        mrp={selectedVariant?.pricing?.sellingPrice ?? null}
        unitPrice={selectedVariant ? getUnitPrice(selectedVariant, getSelectedVariantPrice()) : null}
        inStock={inStock}
        isAdding={isAdding}
        addedFlash={addedFlash}
        onAddToCart={() => void handleAddToCart()}
      />
    </div>
  );
}
