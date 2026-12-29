import Link from "next/link";
import { Headphones, PackageOpen, ShieldCheck, Truck } from "lucide-react";

/** Service promises already published on the storefront (Why Choose section), each linked to its policy page. */
const PROMISES = [
  {
    id: "delivery",
    icon: Truck,
    title: "Pan India delivery",
    copy: "Reliable shipping across India",
    href: "/shipping-policy",
  },
  {
    id: "payments",
    icon: ShieldCheck,
    title: "Secure payments",
    copy: "Encrypted checkout via Razorpay",
    href: "/payment-policy",
  },
  {
    id: "returns",
    icon: PackageOpen,
    title: "Damaged or wrong item?",
    copy: "Report within 48 hours",
    href: "/refund-replacement-policy",
  },
  {
    id: "support",
    icon: Headphones,
    title: "Dedicated support",
    copy: "Before and after every order",
    href: "/contact-us",
  },
] as const;

export function HomePromiseStrip() {
  return (
    <ul className="vt-promises" aria-label="Shopping with Vrindavan Tattva">
      {PROMISES.map(({ id, icon: Icon, title, copy, href }) => (
        <li key={id} className="vt-promises__item">
          <Link href={href} className="vt-promises__inner">
            <span className="vt-promises__icon" aria-hidden="true">
              <Icon size={20} strokeWidth={1.6} />
            </span>
            <span className="vt-promises__text">
              <strong>{title}</strong>
              <span>{copy}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
