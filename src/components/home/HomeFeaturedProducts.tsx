"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ProductCard } from "@/components/cards/ProductCard";
import type { HomeProduct } from "./homeData";

export type FeaturedTab = {
  id: string;
  label: string;
  products: HomeProduct[];
};

export function HomeFeaturedProducts({ tabs }: { tabs: FeaturedTab[] }) {
  const baseId = useId();
  const [active, setActive] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (tabs.length === 0) return null;
  const current = tabs[Math.min(active, tabs.length - 1)];

  function focusTab(index: number) {
    const next = (index + tabs.length) % tabs.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowRight") focusTab(index + 1);
    else if (event.key === "ArrowLeft") focusTab(index - 1);
    else if (event.key === "Home") focusTab(0);
    else if (event.key === "End") focusTab(tabs.length - 1);
    else return;
    event.preventDefault();
  }

  return (
    <div className="vt-featured">
      {tabs.length > 1 ? (
        <div className="vt-tabs" role="tablist" aria-label="Featured product collections">
          {tabs.map((tab, index) => {
            const selected = tab.id === current.id;
            return (
              <button
                key={tab.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                tabIndex={selected ? 0 : -1}
                className="vt-tabs__tab"
                onClick={() => setActive(index)}
                onKeyDown={(event) => onKeyDown(event, index)}
              >
                {tab.label}
                <span className="vt-tabs__count">{tab.products.length}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div
        id={`${baseId}-panel`}
        role={tabs.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={tabs.length > 1 ? `${baseId}-tab-${current.id}` : undefined}
        className="vt-grid"
        key={current.id}
      >
        {current.products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
