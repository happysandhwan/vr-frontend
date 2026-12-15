const FEATURES = [
  "Lab reports for all products",
  "Bilona ghee · stone-pressed oils · chakki atta",
  "Delivery across India in 2-4 days",
  "Secure checkout",
] as const;

type HeaderFeatureBarProps = {
  skeleton?: boolean;
};

function FeatureList({
  duplicate = false,
  skeleton = false,
}: {
  duplicate?: boolean;
  skeleton?: boolean;
}) {
  return (
    <ul
      className={`header-feature-list${duplicate ? " header-feature-list--duplicate" : ""}`}
      aria-label={!duplicate && !skeleton ? "Store features" : undefined}
      aria-hidden={duplicate || skeleton || undefined}
    >
      {FEATURES.map((feature) => (
        <li key={feature} className="header-feature">
          {skeleton ? (
            <span className="vt-header-skeleton__feature-line">{feature}</span>
          ) : (
            feature
          )}
        </li>
      ))}
    </ul>
  );
}

export function HeaderFeatureBar({ skeleton = false }: HeaderFeatureBarProps) {
  return (
    <div className="container">
      <div className={`header-feature-bar${skeleton ? " vt-header-skeleton__features" : ""}`}>
        <div className="header-feature-viewport">
          <div className="header-feature-track">
            <FeatureList skeleton={skeleton} />
            <FeatureList duplicate skeleton={skeleton} />
          </div>
        </div>
      </div>
    </div>
  );
}
