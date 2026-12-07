import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgePercent } from "lucide-react";
import type { Category } from "@/services/categoryService";
import { buildShopHref } from "@/utils/shopFilterUrl";
import { firstSentence } from "./homeData";

export type PromoTile = {
  category: Category;
  /** Highest live discount among fetched products in this category (0 = none known). */
  discount: number;
};

type HomePromotionsProps = {
  tiles: PromoTile[];
  /** Highest live discount across the special-offers feed. */
  dealDiscount: number;
  dealCount: number;
};

export function HomePromotions({ tiles, dealDiscount, dealCount }: HomePromotionsProps) {
  if (tiles.length === 0 && dealDiscount <= 0) return null;

  return (
    <section className="vt-section vt-promos" aria-label="Promotions">
      <div className="container vt-promos__grid">
        {dealDiscount > 0 ? (
          <Link href={buildShopHref({ minDiscount: 1 })} className="vt-deal">
            <span className="vt-deal__icon" aria-hidden="true">
              <BadgePercent size={22} strokeWidth={1.6} />
            </span>
            <span className="vt-deal__kicker">Special offers</span>
            <span className="vt-deal__figure">
              <span className="vt-deal__upto">Up to</span>
              <span className="vt-deal__value">{dealDiscount}%</span>
              <span className="vt-deal__off">off</span>
            </span>
            <span className="vt-deal__copy">
              Special prices on groceries, spices, snacks and other customer
              favourites{dealCount > 1 ? `, across ${dealCount} products on offer` : ""}.
            </span>
            <span className="vt-deal__cta">
              Shop the offers
              <ArrowRight size={16} strokeWidth={1.9} aria-hidden="true" />
            </span>
          </Link>
        ) : null}

        {tiles.map(({ category, discount }) => {
          const image = category.mobileImage || category.image || "";
          const href = buildShopHref({ categorySlugs: [category.slug] });
          return (
            <Link key={category.id} href={href} className="vt-promo">
              <span className="vt-promo__media">
                {image ? (
                  <Image
                    src={image}
                    alt={`${category.name} by Vrindavan Tattva`}
                    fill
                    sizes="(max-width: 767px) 92vw, (max-width: 1199px) 46vw, 36vw"
                    className="vt-promo__image"
                  />
                ) : null}
                {discount > 0 ? (
                  <span className="vt-promo__badge">Up to {discount}% off</span>
                ) : null}
              </span>
              <span className="vt-promo__body">
                <span className="vt-promo__text">
                  <span className="vt-promo__name">{category.name}</span>
                  {category.shortDescription ? (
                    <span className="vt-promo__copy">
                      {firstSentence(category.shortDescription, 110)}
                    </span>
                  ) : null}
                </span>
                <span className="vt-promo__arrow" aria-hidden="true">
                  <ArrowRight size={18} strokeWidth={1.8} />
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
