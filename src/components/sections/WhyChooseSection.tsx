import {
  Award,
  Headphones,
  Leaf,
  MapPin,
  PackageOpen,
  ShieldCheck,
  Star,
  Truck,
  Users,
} from "lucide-react";
import {
  SectionHeading,
  type SectionHeadingProps,
} from "@/components/shared/SectionHeading";

const features = [
  {
    id: "fast-delivery",
    icon: Truck,
    title: "Fast Delivery",
    description:
      "Reliable shipping across India with timely order fulfillment.",
  },
  {
    id: "authentic",
    icon: Leaf,
    title: "100% Authentic Products",
    description:
      "Carefully sourced groceries, spices, and spiritual essentials.",
  },
  {
    id: "secure",
    icon: ShieldCheck,
    title: "Secure Payments",
    description:
      "Safe and encrypted checkout with trusted payment options.",
  },
  {
    id: "returns",
    icon: PackageOpen,
    title: "Easy Returns",
    description:
      "Hassle-free returns for eligible products and quick support.",
  },
  {
    id: "trusted",
    icon: Users,
    title: "Trusted by Thousands",
    description:
      "Loved by families for quality, freshness, and excellent service.",
  },
  {
    id: "support",
    icon: Headphones,
    title: "Dedicated Support",
    description: "Friendly assistance before and after every purchase.",
  },
] as const;

const trustItems = [
  {
    id: "quality",
    icon: Award,
    label: "100% Authentic Quality Products",
  },
  {
    id: "premium",
    icon: Leaf,
    label: "Premium Quality You Can Trust",
  },
  {
    id: "safe",
    icon: ShieldCheck,
    label: "Safe & Secure Shopping",
  },
  {
    id: "delivery",
    icon: MapPin,
    label: "Pan India Delivery",
  },
  {
    id: "customers",
    icon: Star,
    label: "10,000+ Happy Customers",
  },
] as const;


export function WhyChooseSection({
  heading,
}: {
  heading: SectionHeadingProps;
}) {
  return (
    <section
      className="why-choose-section"
      aria-label="Why Choose Vrindavan Rasa"
    >
      <div className="container why-choose-inner">
        <SectionHeading {...heading} />

        <div className="why-choose-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.id}
                className="why-choose-card"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <div className="why-choose-icon-wrap">
                  <Icon size={28} strokeWidth={1.6} className="why-choose-icon" />
                </div>
                <h3 className="why-choose-card-title">{feature.title}</h3>
                <p className="why-choose-card-description">{feature.description}</p>
              </article>
            );
          })}
        </div>

        <ul className="why-choose-trust-bar" aria-label="Trust highlights">
          {trustItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id} className="why-choose-trust-item">
                <span className="why-choose-trust-icon" aria-hidden>
                  <Icon size={18} strokeWidth={1.7} />
                </span>
                <span className="why-choose-trust-label">{item.label}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
