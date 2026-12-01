"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { HeaderParentCategory } from "@/services/categoryService";

type HeaderCategoryNavProps = {
  categories: HeaderParentCategory[];
};

export function HeaderCategoryNav({ categories }: HeaderCategoryNavProps) {
  const pathname = usePathname();
  console.log("HeaderCategoryNav categories:", categories,pathname);
  if (!categories.length) return null;

  const items = [
    { id: 0, name: "All Products", slug: "/products" },
    ...categories,
  ];

  return (
    <nav className="header-categories" aria-label="Product categories">
      <div className="container">
        <div className="header-categories__row">
          {items.map((item) => {
            const active =
              item.slug === "/products"
                ? pathname === "/products"
                : pathname === item.slug ||
                  pathname.startsWith(`/category/${item.slug}`);
            return (
              <Link
                key={item.id || "all"}
                href={item.slug  === "/products" ? "/products" : `/category/${item.slug}`}
                className={`header-categories__link${active ? " is-active" : ""}`}
              >
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
