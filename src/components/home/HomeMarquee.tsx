/**
 * Full-bleed marquee band of product and promise highlights. Every line is
 * taken from copy already published on the storefront (story pillars,
 * promise strip, banners and product names). Pure CSS animation: the list is
 * rendered twice so the loop is seamless, and the duplicate is hidden from
 * screen readers. Pauses on hover/focus and stops for reduced motion.
 */
const HIGHLIGHTS = [
  "A2 Cow Ghee",
  "Handpicked from trusted farms",
  "Kashmiri Lal Mirch",
  "Strict quality checks",
  "Organic Masoor Dal",
  "Preserving natural nutrition",
  "High Protein Multigrain Atta",
  "Hygienic packaging",
  "Premium Dry Fruits",
  "From the land of Vrindavan",
  "Pan India delivery",
] as const;

function MarqueeList({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="vt-marquee__list" aria-hidden={hidden || undefined}>
      {HIGHLIGHTS.map((item) => (
        <li key={item} className="vt-marquee__item">
          <span>{item}</span>
          <span className="vt-marquee__star" aria-hidden="true">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );
}

export function HomeMarquee() {
  return (
    <section className="vt-marquee" aria-label="Why shop with Vrindavan Tattva">
      <div className="vt-marquee__track">
        <MarqueeList />
        <MarqueeList hidden />
      </div>
    </section>
  );
}
