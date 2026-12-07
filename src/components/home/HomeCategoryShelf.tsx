import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Category } from "@/services/categoryService";
import { buildShopHref } from "@/utils/shopFilterUrl";
import { HomeSectionHeader } from "./HomeSectionHeader";

function countLabel(count?: number) {
  if (!count || count < 1) return null;
  return `${count} ${count === 1 ? "product" : "products"}`;
}

export function HomeCategoryShelf({ categories }: { categories: Category[] }) {
  const items = categories.filter((category) => category.slug?.trim());
  if (items.length === 0) return null;

  return (
    <section className="vt-section vt-categories" aria-labelledby="vt-categories-title">
      <div className="container">
        <HomeSectionHeader
          id="vt-categories-title"
          eyebrow="Shop by category"
          title={
            <>
              Shop the pantry, <em>aisle by aisle</em>
            </>
          }
          description="Explore authentic Indian spices, sweets, dry fruits, snacks and everyday kitchen essentials, all in one place."
          action={{ href: "/categories", label: "All categories" }}
        />

        <ul className="vt-categories__grid">
          {items.map((category) => {
            const slug = category.slug.trim();
            const count = countLabel(category.productCount);
            const icon = category.categoryIcon || "";
            return (
              <li key={category.id}>
                <Link
                  href={buildShopHref({ categorySlugs: [slug] })}
                  className="vt-category"
                >
                  <span className="vt-category__arch" aria-hidden="true">
                    {icon ? (
                      <Image
                        src={icon}
                        alt=""
                        width={160}
                        height={160}
                        sizes="96px"
                        className="vt-category__icon"
                      />
                    ) : (
                      <span className="vt-category__initial">
                        {category.name.charAt(0)}
                      </span>
                    )}
                  </span>
                  <span className="vt-category__name">{category.name}</span>
                  <span className="vt-category__meta">
                    {count ?? "Explore"}
                    <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
