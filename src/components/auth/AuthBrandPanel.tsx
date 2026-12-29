"use client";

import Image from "next/image";
import { ShoppingBag, Gift } from "lucide-react";

const FEATURES = [
  { icon: ShoppingBag, title: "Quick & easy shopping", desc: "Save time and shop faster" },
  { icon: Gift, title: "Exclusive offers", desc: "Get access to special deals" },
] as const;

export default function AuthBrandPanel() {
  return (
    <aside className="auth-brand-panel">
      <div className="auth-brand-content">
        <Image
          src="/logo/site-vertical-logo.svg"
          alt="Vrindavan Tattva"
          width={792}
          height={488}
          className="auth-brand-logo-img"
          priority
        />

        <h2 className="auth-brand-heading">
          Welcome <em>back</em>
        </h2>
        <p className="auth-brand-sub">
          Login to explore authentic products rooted in India&apos;s food heritage.
        </p>

        <ul className="auth-brand-features">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <li key={title} className="auth-brand-feature">
              <span className="auth-brand-feature-icon" aria-hidden="true">
                <Icon size={17} strokeWidth={1.7} />
              </span>
              <span>
                <span className="auth-brand-feature-title">{title}</span>
                <span className="auth-brand-feature-desc">{desc}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="auth-brand-art" aria-hidden="true" />
    </aside>
  );
}
