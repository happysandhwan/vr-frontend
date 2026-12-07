import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

/** Small peacock-feather "eye", echoing the feather in the brand mark. */
export function FeatherEye({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 32"
      width="15"
      height="20"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 1.5C5.8 7.4 3 13 3 18.2 3 24.6 7 30 12 30s9-5.4 9-11.8C21 13 18.2 7.4 12 1.5Z"
        fill="currentColor"
        opacity="0.28"
      />
      <ellipse cx="12" cy="19.5" rx="5.4" ry="6.6" fill="currentColor" opacity="0.6" />
      <ellipse cx="12" cy="20.5" rx="2.6" ry="3.3" fill="currentColor" />
    </svg>
  );
}

type HomeSectionHeaderProps = {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  description?: string;
  action?: { href: string; label: string };
  tone?: "light" | "dark";
  align?: "split" | "center";
};

export function HomeSectionHeader({
  id,
  eyebrow,
  title,
  description,
  action,
  tone = "light",
  align = "split",
}: HomeSectionHeaderProps) {
  return (
    <header
      className={`vt-head vt-head--${align}${tone === "dark" ? " vt-head--dark" : ""}`}
    >
      <div className="vt-head__lead">
        <p className="vt-eyebrow">
          <FeatherEye className="vt-eyebrow__mark" />
          {eyebrow}
        </p>
        <h2 id={id} className="vt-title">
          {title}
        </h2>
      </div>
      {description || action ? (
        <div className="vt-head__aside">
          {description ? <p className="vt-head__copy">{description}</p> : null}
          {action ? (
            <Link href={action.href} className="vt-link">
              {action.label}
              <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
