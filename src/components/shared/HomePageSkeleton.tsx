import Image from "next/image";

/**
 * Homepage loading state (Suspense fallback). Mirrors the homepage layout so
 * nothing jumps when content streams in, with a quiet branded loading mark.
 */
export function HomePageSkeleton() {
  return (
    <div className="vt-skel" aria-busy="true">
      <span className="vt-skel__sr" role="status">
        Loading homepage
      </span>

      <div className="container" aria-hidden="true">
        <div className="vt-skel__hero">
          <div className="vt-skel__brand">
            <Image
              src="/logo/site-vertical-logo.svg"
              alt=""
              width={792}
              height={488}
              className="vt-skel__logo"
              priority
            />
            <span className="vt-skel__progress">
              <span />
            </span>
            <span className="vt-skel__caption">Preparing your pantry</span>
          </div>
        </div>

        <div className="vt-skel__promises">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="vt-skel__promise">
              <span className="vt-skel__dot vt-skel__shine" />
              <span className="vt-skel__lines">
                <span className="vt-skel__line vt-skel__shine" />
                <span className="vt-skel__line vt-skel__line--short vt-skel__shine" />
              </span>
            </div>
          ))}
        </div>

        <div className="vt-skel__head">
          <span className="vt-skel__line vt-skel__line--eyebrow vt-skel__shine" />
          <span className="vt-skel__line vt-skel__line--title vt-skel__shine" />
        </div>
        <div className="vt-skel__arches">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="vt-skel__arch-item">
              <span className="vt-skel__arch vt-skel__shine" />
              <span className="vt-skel__line vt-skel__line--center vt-skel__shine" />
            </div>
          ))}
        </div>

        <div className="vt-skel__head">
          <span className="vt-skel__line vt-skel__line--eyebrow vt-skel__shine" />
          <span className="vt-skel__line vt-skel__line--title vt-skel__shine" />
        </div>
        <div className="vt-skel__tabs">
          {Array.from({ length: 4 }, (_, index) => (
            <span key={index} className="vt-skel__tab vt-skel__shine" />
          ))}
        </div>
        <div className="vt-skel__cards">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="vt-skel__card">
              <span className="vt-skel__card-media vt-skel__shine" />
              <span className="vt-skel__line vt-skel__line--short vt-skel__shine" />
              <span className="vt-skel__line vt-skel__shine" />
              <span className="vt-skel__line vt-skel__line--price vt-skel__shine" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
