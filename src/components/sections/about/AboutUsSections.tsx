import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sparkles,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "@/services/categoryService";

const photos = {
  hero: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1600&q=85",
  story:
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=85",
  quality:
    "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1400&q=85",
  heritage:
    "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=85",
  closing:
    "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=2000&q=85",
};

const collectionGroups = [
  {
    id: "spices",
    name: "Spices & Masalas",
    search: "spices",
    match: ["spice", "masala"],
    image: photos.hero,
    alt: "A colorful selection of Indian spices",
  },
  {
    id: "dry-fruits",
    name: "Dry Fruits & Nuts",
    search: "dry fruits",
    match: ["dry fruit", "nut", "almond", "cashew"],
    image:
      "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=900&q=80",
    alt: "A selection of nuts and dried fruit",
  },
  {
    id: "grains",
    name: "Rice, Atta & Grains",
    search: "rice atta grains",
    match: ["rice", "atta", "grain", "flour", "wheat"],
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
    alt: "Freshly baked bread made with grains",
  },
  {
    id: "pulses",
    name: "Pulses & Dals",
    search: "pulses dal",
    match: ["pulse", "dal", "lentil"],
    image: photos.story,
    alt: "A field of crops in warm afternoon light",
  },
  {
    id: "oils-ghee",
    name: "Oils & Ghee",
    search: "oils ghee",
    match: ["oil", "ghee"],
    image: photos.quality,
    alt: "Golden cooking oil poured into a glass bottle",
  },
  {
    id: "sweets-snacks",
    name: "Sweets & Snacks",
    search: "sweets snacks",
    match: ["sweet", "snack", "namkeen"],
    image: photos.heritage,
    alt: "A freshly prepared meal with colorful ingredients",
  },
] as const;

const values: {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
  {
    id: "selected",
    icon: Leaf,
    title: "Carefully Selected",
    description: "Products selected with attention to quality and consistency.",
  },
  {
    id: "quality",
    icon: ShieldCheck,
    title: "Quality Focused",
    description: "A strong focus on product quality and food safety.",
  },
  {
    id: "tradition",
    icon: Wheat,
    title: "Traditional Goodness",
    description: "Inspired by India's rich food traditions.",
  },
  {
    id: "customer",
    icon: HeartHandshake,
    title: "Customer First",
    description: "Committed to making every shopping experience better.",
  },
];

export function AboutUsContent({ categories }: { categories: Category[] }) {
  return (
    <div className="about-page">
      <AboutHeroSection />
      <AboutWhoWeAreSection />
      <MissionVisionSection />
      <WhyChooseUsSection />
      <AboutCategoriesSection categories={categories} />
      <QualityPromiseSection />
      <FoodHeritageSection />
      <AboutCTASection />
    </div>
  );
}

export function AboutHeroSection() {
  return (
    <section className="about-hero" aria-labelledby="about-hero-title">
      <div className="container">
        <nav className="about-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">About Us</span>
        </nav>

        <div className="about-hero__layout">
          <div className="about-hero__copy about-reveal">
            <p className="about-eyebrow">
              <span aria-hidden="true" />
              The Vrindavan Tattva story
            </p>
            <h1 id="about-hero-title">
              Bringing Nature&apos;s Goodness to Your Everyday Life
            </h1>
            <p className="about-lead">
              At Vrindavan Tattva, we believe that good food is the foundation
              of a healthy and happy life. Our journey began with a simple
              vision – to bring authentic, quality food products closer to every
              Indian household.
            </p>
            <p className="about-hero__supporting">
              From everyday kitchen essentials to traditional Indian delicacies,
              we bring together quality, care and the richness of India&apos;s
              food heritage.
            </p>
            <Link href="/products" className="about-text-link">
              Explore our products
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <div className="about-image-frame about-hero__image about-reveal">
            <Image
              src={photos.hero}
              alt="A vibrant arrangement of Indian spices and ingredients"
              fill
              priority
              sizes="(max-width: 767px) 100vw, 52vw"
              className="about-image"
            />
            <span className="about-image-caption">
              Goodness, gathered for everyday living
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AboutWhoWeAreSection() {
  return (
    <section
      className="about-section about-who"
      aria-labelledby="about-who-title"
    >
      <div className="container about-split">
        <div className="about-image-frame about-split__image about-reveal">
          <Image
            src={photos.story}
            alt="Green fields stretching across the Indian countryside"
            fill
            sizes="(max-width: 767px) 100vw, 48vw"
            className="about-image"
          />
        </div>
        <div className="about-copy-block about-reveal">
          <p className="about-eyebrow">
            <span aria-hidden="true" />
            Who we are
          </p>
          <h2 id="about-who-title">
            More Than Just Food, A Commitment to Goodness
          </h2>
          <p>
            Vrindavan Tattva is an Indian food brand dedicated to offering
            carefully selected food essentials for everyday living. We bring
            together traditional food values and modern quality expectations to
            make your shopping experience simple and trustworthy.
          </p>
          <p>
            Our collection includes spices, grains, pulses, dry fruits, oils,
            ghee, sweets and much more.
          </p>
          <Link href="/categories" className="about-text-link">
            Browse our collections
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function MissionVisionSection() {
  return (
    <section
      className="about-section about-mission"
      aria-labelledby="about-mission-title"
    >
      <div className="container">
        <header className="about-section-heading about-reveal">
          <p className="about-eyebrow">
            <span aria-hidden="true" />
            What guides us
          </p>
          <h2 id="about-mission-title">Our Mission &amp; Vision</h2>
        </header>
        <div className="about-mission__grid">
          <article className="about-mission__item about-reveal">
            <span className="about-line-icon" aria-hidden="true">
              <Leaf size={27} strokeWidth={1.6} />
            </span>
            <p className="about-card-eyebrow">Our Mission</p>
            <h3>Good food, closer to every home.</h3>
            <p>
              To make quality food products accessible to every household while
              preserving the goodness of traditional Indian food.
            </p>
          </article>
          <article className="about-mission__item about-reveal">
            <span className="about-line-icon" aria-hidden="true">
              <Sparkles size={27} strokeWidth={1.6} />
            </span>
            <p className="about-card-eyebrow">Our Vision</p>
            <h3>A name families can rely on.</h3>
            <p>
              To become a trusted Indian food brand known for quality,
              authenticity and customer satisfaction.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

export function WhyChooseUsSection() {
  return (
    <section
      className="about-section about-values"
      aria-labelledby="about-values-title"
    >
      <div className="container">
        <header className="about-section-heading about-reveal">
          <p className="about-eyebrow">
            <span aria-hidden="true" />
            The Tattva difference
          </p>
          <h2 id="about-values-title">What Makes Us Different</h2>
        </header>
        <ul className="about-values__grid">
          {values.map(({ id, icon: Icon, title, description }) => (
            <li className="about-value about-reveal" key={id}>
              <span className="about-line-icon" aria-hidden="true">
                <Icon size={28} strokeWidth={1.6} />
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function AboutCategoriesSection({
  categories,
}: {
  categories: Category[];
}) {
  const cards = collectionGroups.map((group) => {
    const category = categories.find((item) => {
      const searchableName = `${item.name} ${item.slug}`.toLowerCase();
      return group.match.some((term) => searchableName.includes(term));
    });

    return {
      ...group,
      image: category?.image?.trim() || group.image,
      imageAlt: category ? `${category.name} food collection` : group.alt,
      href: category?.slug
        ? `/category/${encodeURIComponent(category.slug)}`
        : `/products?search=${encodeURIComponent(group.search)}`,
    };
  });

  return (
    <section
      className="about-section about-collections"
      aria-labelledby="about-collections-title"
    >
      <div className="container">
        <header className="about-section-heading about-reveal">
          <p className="about-eyebrow">
            <span aria-hidden="true" />
            From our pantry to yours
          </p>
          <h2 id="about-collections-title">
            Everything Your Kitchen Needs, All in One Place
          </h2>
        </header>
        <div className="about-collections__grid">
          {cards.map((card) => (
            <Link
              className="about-collection about-reveal"
              href={card.href}
              key={card.id}
            >
              <span className="about-collection__image">
                <Image
                  src={card.image}
                  alt={card.imageAlt}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1023px) 33vw, 25vw"
                  className="about-image"
                />
              </span>
              <span className="about-collection__label">
                <span>{card.name}</span>
                <ArrowRight size={17} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
        <div className="about-section-action">
          <Link href="/products" className="about-button about-button--outline">
            Explore Our Products
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function QualityPromiseSection() {
  return (
    <section
      className="about-section about-quality"
      aria-labelledby="about-quality-title"
    >
      <div className="container about-split about-split--reverse">
        <div className="about-copy-block about-reveal">
          <p className="about-eyebrow">
            <span aria-hidden="true" />
            Our quality promise
          </p>
          <h2 id="about-quality-title">
            Quality You Can Feel, Goodness You Can Trust
          </h2>
          <p>
            We understand that food is a part of every family&apos;s daily life.
            That&apos;s why we believe quality should never be an afterthought.
            From product selection to packaging, we aim to maintain high
            standards at every step.
          </p>
          <ul className="about-quality__list">
            <li>
              <Check size={17} aria-hidden="true" />
              Care in the choices we bring together
            </li>
            <li>
              <Check size={17} aria-hidden="true" />
              Attention to the details that matter at home
            </li>
            <li>
              <Check size={17} aria-hidden="true" />A continued commitment to
              your trust
            </li>
          </ul>
        </div>
        <div className="about-image-frame about-split__image about-reveal">
          <Image
            src={photos.quality}
            alt="Golden oil and thoughtfully arranged kitchen ingredients"
            fill
            sizes="(max-width: 767px) 100vw, 48vw"
            className="about-image"
          />
        </div>
      </div>
    </section>
  );
}

export function FoodHeritageSection() {
  return (
    <section
      className="about-section about-heritage"
      aria-labelledby="about-heritage-title"
    >
      <div className="container about-split">
        <div className="about-image-frame about-split__image about-reveal">
          <Image
            src={photos.heritage}
            alt="A table filled with colorful, freshly prepared food"
            fill
            sizes="(max-width: 767px) 100vw, 48vw"
            className="about-image"
          />
        </div>
        <div className="about-copy-block about-reveal">
          <p className="about-eyebrow">
            <span aria-hidden="true" />A living food heritage
          </p>
          <h2 id="about-heritage-title">
            Rooted in Tradition, Made for Modern Living
          </h2>
          <p>
            India&apos;s food culture is built on generations of knowledge,
            traditional ingredients and timeless flavours. At Vrindavan Tattva,
            we celebrate this heritage by bringing traditional food essentials
            into modern kitchens.
          </p>
        </div>
      </div>
    </section>
  );
}

export function AboutCTASection() {
  return (
    <section className="about-cta" aria-labelledby="about-cta-title">
      <Image
        src={photos.closing}
        alt=""
        fill
        sizes="100vw"
        className="about-cta__image"
      />
      <div className="about-cta__overlay" aria-hidden="true" />
      <div className="container about-cta__content about-reveal">
        <p className="about-eyebrow about-eyebrow--light">
          <span aria-hidden="true" />
          Join our journey
        </p>
        <h2 id="about-cta-title">Good Food. Better Living. Every Day.</h2>
        <p>
          Make every meal special with thoughtfully selected food essentials
          from Vrindavan Tattva. Discover the goodness of traditional Indian
          ingredients and bring home quality you can trust.
        </p>
        <Link href="/products" className="about-button">
          Shop Now
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
