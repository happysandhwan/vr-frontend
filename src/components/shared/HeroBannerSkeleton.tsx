import Image from "next/image";

export function HeroBannerSkeleton() {
  return (
    <div className="vt-skel__hero" aria-hidden="true">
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
  );
}
