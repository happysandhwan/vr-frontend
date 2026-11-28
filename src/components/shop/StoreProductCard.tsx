"use client";

import { ProductCard } from "@/components/cards/ProductCard";
import { mapStoreListProduct } from "@/services/shopProductMapper";
import type { Product } from "@/services/productService";

type StoreProductCardProps = {
  product: Product;
};

/** Thin adapter — always renders the shared ProductCard. */
export function StoreProductCard({ product }: StoreProductCardProps) {
  return <ProductCard product={mapStoreListProduct(product)} />;
}
