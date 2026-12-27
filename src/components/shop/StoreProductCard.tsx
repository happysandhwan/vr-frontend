"use client";

import { ProductCard } from "@/components/cards/ProductCard";
import { mapStoreListProduct } from "@/services/shopProductMapper";
import type { Product } from "@/services/productService";

type StoreProductCardProps = {
  product: Product;
  itemListName?: string;
  itemIndex?: number;
};

/** Thin adapter — always renders the shared ProductCard. */
export function StoreProductCard({
  product,
  itemListName,
  itemIndex,
}: StoreProductCardProps) {
  return (
    <ProductCard
      product={mapStoreListProduct(product)}
      itemListName={itemListName}
      itemIndex={itemIndex}
    />
  );
}
