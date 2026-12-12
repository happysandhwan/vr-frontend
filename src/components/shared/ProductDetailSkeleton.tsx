/**
 * Loading state for /product/[slug]. Mirrors the live PDP layout (gallery,
 * purchase panel, weight cards, combo, description, reviews, recommendations)
 * so the page doesn't jump when the real content streams in.
 */

function Bone({ className = "" }: { className?: string }) {
  return <span className={`vt-skel-bone store-skeleton-shimmer ${className}`.trim()} />;
}

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

export function ProductDetailSkeleton() {
  return (
    <div
      className="vt-pdp-skel"
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading product"
    >
      <div className="container">
        <div className="vt-pdp-skel__crumbs" aria-hidden="true">
          <Bone className="sw-3" />
          <Bone className="sw-4" />
          <Bone className="sw-12" />
        </div>

        <div className="vt-pdp-skel__grid" aria-hidden="true">
          {/* Gallery */}
          <div className="vt-pdp-skel__gallery">
            <Bone className="vt-pdp-skel__main" />
            <div className="vt-pdp-skel__thumbs">
              {range(4).map((index) => (
                <Bone key={index} className="vt-pdp-skel__thumb" />
              ))}
            </div>
          </div>

          {/* Purchase panel */}
          <div className="vt-pdp-skel__panel">
            <div className="vt-pdp-skel__row is-between">
              <Bone className="vt-pdp-skel__pill sw-5" />
              <Bone className="vt-pdp-skel__pill vt-pdp-skel__pill--lg sw-6" />
            </div>

            <div className="vt-pdp-skel__title">
              <Bone className="sw-full" />
              <Bone className="sw-85" />
              <Bone className="sw-55" />
            </div>
            <Bone className="vt-pdp-skel__line sw-12" />

            <div className="vt-pdp-skel__copy">
              <Bone className="vt-pdp-skel__line sw-full" />
              <Bone className="vt-pdp-skel__line sw-90" />
              <Bone className="vt-pdp-skel__line sw-60" />
            </div>

            <hr className="vt-pdp-skel__rule" />

            <div className="vt-pdp-skel__row">
              <Bone className="vt-pdp-skel__price" />
              <Bone className="vt-pdp-skel__line sw-5" />
              <Bone className="vt-pdp-skel__pill sw-5" />
            </div>
            <Bone className="vt-pdp-skel__line vt-pdp-skel__line--sm sw-6" />

            <hr className="vt-pdp-skel__rule" />

            <Bone className="vt-pdp-skel__heading" />
            <div className="vt-pdp-skel__variants">
              {range(4).map((index) => (
                <div key={index} className="vt-pdp-skel__variant">
                  <div className="vt-pdp-skel__row is-between">
                    <Bone className="vt-pdp-skel__variant-title" />
                    <Bone className="vt-pdp-skel__dot" />
                  </div>
                  <Bone className="vt-pdp-skel__line vt-pdp-skel__line--sm sw-60" />
                  <Bone className="vt-pdp-skel__line sw-75" />
                  <Bone className="vt-pdp-skel__line vt-pdp-skel__line--sm sw-50" />
                  <span className="vt-pdp-skel__variant-foot" />
                </div>
              ))}
            </div>

            <div className="vt-pdp-skel__delivery">
              <Bone className="vt-pdp-skel__line sw-40" />
              <div className="vt-pdp-skel__delivery-form">
                <Bone className="vt-pdp-skel__field" />
                <Bone className="vt-pdp-skel__button" />
                <Bone className="vt-pdp-skel__button" />
              </div>
            </div>

            <div className="vt-pdp-skel__actions">
              <Bone className="vt-pdp-skel__qty" />
              <Bone className="vt-pdp-skel__cta" />
              <Bone className="vt-pdp-skel__cta" />
            </div>

            <div className="vt-pdp-skel__trust">
              {range(3).map((index) => (
                <div key={index} className="vt-pdp-skel__trust-item">
                  <Bone className="vt-pdp-skel__dot" />
                  <Bone className="vt-pdp-skel__line vt-pdp-skel__line--sm sw-full" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Build your combo */}
        <div className="vt-pdp-skel__combo" aria-hidden="true">
          <Bone className="vt-pdp-skel__line vt-pdp-skel__line--sm sw-8" />
          <Bone className="vt-pdp-skel__section-title" />
          <Bone className="vt-pdp-skel__line sw-30" />
          <div className="vt-pdp-skel__combo-body">
            <div className="vt-pdp-skel__combo-items">
              {range(3).map((index) => (
                <div key={index} className="vt-pdp-skel__tile">
                  <Bone className="vt-pdp-skel__tile-media" />
                  <div className="vt-pdp-skel__tile-info">
                    <Bone className="vt-pdp-skel__line vt-pdp-skel__line--sm sw-40" />
                    <Bone className="vt-pdp-skel__line sw-full" />
                    <Bone className="vt-pdp-skel__line sw-50" />
                  </div>
                </div>
              ))}
            </div>
            <div className="vt-pdp-skel__summary">
              <span className="vt-pdp-skel__summary-line sw-50" />
              <span className="vt-pdp-skel__summary-line vt-pdp-skel__summary-line--lg sw-60" />
              <span className="vt-pdp-skel__summary-line sw-75" />
              <span className="vt-pdp-skel__summary-cta" />
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="vt-pdp-skel__section vt-pdp-skel__story" aria-hidden="true">
          <div className="vt-pdp-skel__story-head">
            <Bone className="vt-pdp-skel__line vt-pdp-skel__line--sm sw-60" />
            <Bone className="vt-pdp-skel__section-title" />
            <Bone className="vt-pdp-skel__section-title sw-75" />
          </div>
          <div className="vt-pdp-skel__copy">
            <Bone className="vt-pdp-skel__line vt-pdp-skel__line--lg sw-60" />
            {range(5).map((index) => (
              <Bone
                key={index}
                className={`vt-pdp-skel__line ${index === 4 ? "sw-55" : "sw-full"}`}
              />
            ))}
          </div>
        </div>

        {/* Reviews */}
        <div className="vt-pdp-skel__section" aria-hidden="true">
          <Bone className="vt-pdp-skel__section-title" />
          <Bone className="vt-pdp-skel__line sw-30" />
          <div className="vt-pdp-skel__reviews">
            <div className="vt-pdp-skel__review-summary">
              <Bone className="vt-pdp-skel__score" />
              {range(5).map((index) => (
                <Bone key={index} className="vt-pdp-skel__line vt-pdp-skel__line--sm sw-full" />
              ))}
            </div>
            <div className="vt-pdp-skel__review-list">
              {range(3).map((index) => (
                <div key={index} className="vt-pdp-skel__review">
                  <div className="vt-pdp-skel__row is-between">
                    <Bone className="vt-pdp-skel__line sw-12" />
                    <Bone className="vt-pdp-skel__line vt-pdp-skel__line--sm sw-6" />
                  </div>
                  <Bone className="vt-pdp-skel__line sw-8" />
                  <Bone className="vt-pdp-skel__line sw-75" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <section className="vt-pdp-skel__related" aria-hidden="true">
        <div className="container">
          <div className="vt-pdp-skel__related-head">
            <Bone className="vt-pdp-skel__line vt-pdp-skel__line--sm sw-8" />
            <Bone className="vt-pdp-skel__section-title" />
          </div>
          <div className="vt-pdp-skel__cards">
            {range(5).map((index) => (
              <div key={index} className="vt-pdp-skel__card">
                <Bone className="vt-pdp-skel__card-media" />
                <Bone className="vt-pdp-skel__line vt-pdp-skel__line--sm sw-40" />
                <Bone className="vt-pdp-skel__line sw-full" />
                <Bone className="vt-pdp-skel__line sw-60" />
                <Bone className="vt-pdp-skel__line sw-40" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
