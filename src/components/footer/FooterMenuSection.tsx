"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface FooterMenuLinkItem {
  id: number;
  label: string;
  url: string;
  position: number;
}

export interface FooterMenuSectionData {
  id: number;
  title: string;
  position: number;
  items: FooterMenuLinkItem[];
}

function FooterLink({ item }: { item: FooterMenuLinkItem }) {
  const href = item.url.trim();
  const isExternal = /^(https?:|mailto:|tel:)/i.test(href);

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="footer-link"
      >
        {item.label}
      </a>
    );
  }

  return (
    <Link href={href} className="footer-link">
      {item.label}
    </Link>
  );
}

/**
 * Footer link group. On phones the heading becomes an accordion toggle
 * (mobile.css); on tablet/desktop it renders as the original open list.
 */
export function FooterMenuSection({ section }: { section: FooterMenuSectionData }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className={`footer-section vt-footer-acc${open ? " is-open" : ""}`}>
      <h3 className="footer-section-title">
        <span className="vt-footer-acc__label">{section.title}</span>
        <button
          type="button"
          className="vt-footer-acc__toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          <span>{section.title}</span>
          <ChevronDown aria-hidden />
        </button>
      </h3>
      <div className="vt-footer-acc__panel" id={panelId}>
        <ul className="footer-link-list">
          {section.items.map((item) => (
            <li key={item.id}>
              <FooterLink item={item} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
