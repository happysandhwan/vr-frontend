import type { CartItemData } from "@/services/cartService";

export type Ga4Item = {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_brand?: string;
  item_category?: string;
  item_variant?: string;
  item_list_name?: string;
  index?: number;
};

export type Ga4ItemInput = {
  id?: string | number | null;
  name?: string | null;
  price?: string | number | null;
  quantity?: string | number | null;
  brand?: string | null;
  category?: string | null;
  variant?: string | null;
  listName?: string | null;
  index?: number | null;
};

export type Ga4EcommerceEventName =
  | "view_item"
  | "view_item_list"
  | "select_item"
  | "add_to_cart"
  | "remove_from_cart"
  | "view_cart"
  | "begin_checkout"
  | "add_shipping_info"
  | "add_payment_info"
  | "purchase";

type Ga4EcommerceEventParameters = {
  currency?: "INR";
  value?: number;
  tax?: number | string | null;
  shipping?: number | string | null;
  transaction_id?: string;
  payment_type?: string;
  item_list_name?: string;
  items: Ga4Item[];
};

type NonPurchaseEventName = Exclude<Ga4EcommerceEventName, "purchase">;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const memoryTrackedPurchases = new Set<string>();

function finiteNonNegative(value: unknown): number | undefined {
  if (
    value === null ||
    value === undefined ||
    (typeof value === "string" && !value.trim())
  ) {
    return undefined;
  }
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function nonEmptyString(value: unknown): string | undefined {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const normalized = String(value).trim();
  return normalized || undefined;
}

function joinedProductName(
  productName: string | null | undefined,
  variantName: string | null | undefined,
): string | undefined {
  const product = productName?.trim();
  const variant = variantName?.trim();
  if (!product) return variant;
  const normalizedProduct = product.toLowerCase();
  const normalizedVariant = variant?.toLowerCase();
  if (
    !variant ||
    normalizedProduct === normalizedVariant ||
    normalizedProduct.endsWith(` ${normalizedVariant}`)
  ) {
    return product;
  }
  return `${product} ${variant}`;
}

export function toGa4Item(input: Ga4ItemInput): Ga4Item | null {
  const itemId = nonEmptyString(input.id);
  const itemName = nonEmptyString(input.name);
  if (!itemId || !itemName) return null;

  const price = finiteNonNegative(input.price);
  const quantity = finiteNonNegative(
    input.quantity === undefined ? 1 : input.quantity,
  );
  const numericItemId = Number(itemId);
  if (
    itemId.toLowerCase() === "nan" ||
    itemId.toLowerCase() === "undefined" ||
    itemId.toLowerCase() === "null" ||
    (Number.isFinite(numericItemId) &&
      (!Number.isInteger(numericItemId) || numericItemId <= 0)) ||
    price === undefined ||
    quantity === undefined ||
    !Number.isInteger(quantity) ||
    quantity <= 0
  ) {
    return null;
  }

  const item: Ga4Item = {
    item_id: itemId,
    item_name: itemName,
    price,
    quantity,
  };
  const brand = nonEmptyString(input.brand);
  const category = nonEmptyString(input.category);
  const variant = nonEmptyString(input.variant);
  const listName = nonEmptyString(input.listName);
  const index = finiteNonNegative(input.index);

  if (brand) item.item_brand = brand;
  if (category) item.item_category = category;
  if (variant) item.item_variant = variant;
  if (listName) item.item_list_name = listName;
  if (index !== undefined && Number.isInteger(index)) item.index = index;

  return item;
}

export function cartItemToGa4Item(
  item: CartItemData,
  quantity = item.quantity,
): Ga4Item | null {
  const variantName = item.variantName?.trim() || item.variant?.name?.trim();
  const productName =
    item.productName?.trim() || item.variant?.product?.productName?.trim();

  return toGa4Item({
    id: item.variationId || item.variant?.id,
    name: joinedProductName(productName, variantName),
    price: item.finalPrice ?? item.priceAtTime,
    quantity,
    variant: variantName,
  });
}

export type OrderItemAnalyticsData = {
  variationId?: number | null;
  productId?: number | null;
  sku?: string | null;
  productName?: string | null;
  variantName?: string | null;
  quantity?: number | null;
  unitPrice?: number | string | null;
};

export function orderItemToGa4Item(item: OrderItemAnalyticsData): Ga4Item | null {
  if (item.quantity == null) return null;
  return toGa4Item({
    id: item.variationId || item.productId || item.sku,
    name: joinedProductName(item.productName, item.variantName),
    price: item.unitPrice,
    quantity: item.quantity,
    variant: item.variantName,
  });
}

export function ga4ItemsValue(items: Ga4Item[]): number | undefined {
  if (!items.length) return undefined;

  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}

function dispatchEvent(
  eventName: string,
  parameters: Record<string, unknown>,
): boolean {
  if (typeof window === "undefined") return false;

  const command = ["event", eventName, parameters] as const;
  if (typeof window.gtag === "function") {
    window.gtag(...command);
  } else {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(command);
  }
  return true;
}

function sendEcommerceEvent(
  eventName: Ga4EcommerceEventName,
  parameters: Ga4EcommerceEventParameters,
): boolean {
  const items = parameters.items.filter(
    (item) => item.item_id.trim() && item.item_name.trim(),
  );
  if (!items.length && eventName !== "view_cart") return false;

  const payload: Record<string, unknown> = {
    currency: parameters.currency ?? "INR",
    items,
  };
  const value = finiteNonNegative(parameters.value);
  const tax = finiteNonNegative(parameters.tax);
  const shipping = finiteNonNegative(parameters.shipping);
  const transactionId = nonEmptyString(parameters.transaction_id);
  const paymentType = nonEmptyString(parameters.payment_type);
  const itemListName = nonEmptyString(parameters.item_list_name);

  if (value !== undefined) payload.value = value;
  if (tax !== undefined) payload.tax = tax;
  if (shipping !== undefined) payload.shipping = shipping;
  if (transactionId) payload.transaction_id = transactionId;
  if (paymentType) payload.payment_type = paymentType;
  if (itemListName) payload.item_list_name = itemListName;

  return dispatchEvent(eventName, payload);
}

export function trackEcommerceEvent(
  eventName: NonPurchaseEventName,
  parameters: Ga4EcommerceEventParameters,
): boolean {
  return sendEcommerceEvent(eventName, parameters);
}

export type ConfirmedPurchaseAnalyticsData = {
  transactionId: string;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  value: number | string;
  shipping?: number | string | null;
  tax?: number | string | null;
  items: Ga4Item[];
};

export function trackConfirmedPurchase(
  order: ConfirmedPurchaseAnalyticsData,
): boolean {
  const transactionId = nonEmptyString(order.transactionId);
  const orderStatus = (nonEmptyString(order.orderStatus) || "").toLowerCase();
  const paymentMethod = (nonEmptyString(order.paymentMethod) || "").toLowerCase();
  const paymentStatus = (nonEmptyString(order.paymentStatus) || "").toLowerCase();
  const confirmedStatuses = new Set([
    "confirmed",
    "processing",
    "shipped",
    "delivered",
  ]);
  const confirmedPayment =
    paymentMethod === "cod"
      ? paymentStatus === "pending" || paymentStatus === "paid"
      : paymentMethod === "online" && paymentStatus === "paid";

  if (
    !transactionId ||
    !confirmedStatuses.has(orderStatus) ||
    !confirmedPayment ||
    typeof window === "undefined"
  ) {
    return false;
  }

  const storageKey = `vt_ga4_purchase_${transactionId}`;
  if (memoryTrackedPurchases.has(storageKey)) return false;

  try {
    if (window.localStorage.getItem(storageKey)) {
      memoryTrackedPurchases.add(storageKey);
      return false;
    }
  } catch {
    // GA4 also deduplicates purchases by transaction_id if browser storage is unavailable.
  }

  const value = finiteNonNegative(order.value);
  if (
    value === undefined ||
    !Array.isArray(order.items) ||
    !order.items.length
  ) {
    return false;
  }

  const sent = sendEcommerceEvent("purchase", {
    currency: "INR",
    transaction_id: transactionId,
    value,
    shipping: order.shipping,
    tax: order.tax,
    items: order.items,
  });

  if (!sent) return false;

  memoryTrackedPurchases.add(storageKey);
  try {
    window.localStorage.setItem(storageKey, "1");
  } catch {
    // GA4 transaction_id remains the cross-refresh deduplication fallback.
  }
  return true;
}

export type PlacedOrderAnalyticsData = {
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number | string;
  shippingFee?: number | string | null;
  items?: OrderItemAnalyticsData[] | null;
};

export function trackPlacedOrderPurchase(
  order: PlacedOrderAnalyticsData,
): boolean {
  const items = Array.isArray(order.items)
    ? order.items
        .map((item) => orderItemToGa4Item(item))
        .filter((item) => item !== null)
    : [];

  return trackConfirmedPurchase({
    transactionId: order.orderNumber,
    orderStatus: order.orderStatus,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    value: order.subtotal,
    shipping: order.shippingFee,
    items,
  });
}

export function trackPageView(pathname: string): boolean {
  if (typeof window === "undefined" || !pathname) return false;

  return dispatchEvent("page_view", {
    page_path: pathname,
    page_location: `${window.location.origin}${pathname}`,
    page_title: document.title,
  });
}
