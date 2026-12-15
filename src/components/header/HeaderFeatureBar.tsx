const FEATURES = [
  "Lab reports for all products",
  "Bilona ghee · stone-pressed oils · chakki atta",
  "Delivery across India in 2-4 days",
  "Secure checkout",
] as const;

export function HeaderFeatureBar() {
  return (
    <div className="container">
      <div className="header-feature-bar">
        <div className="header-feature-viewport">
          <div className="header-feature-track">
            <ul className="header-feature-list" aria-label="Store features">
              {FEATURES.map((feature) => (
                <li key={feature} className="header-feature">
                  {feature}
                </li>
              ))}
            </ul>
            <ul
              className="header-feature-list header-feature-list--duplicate"
              aria-hidden="true"
            >
              {FEATURES.map((feature) => (
                <li key={feature} className="header-feature">
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
