import Link from "next/link";
import { ArrowRight, Leaf, PackageCheck, ShieldCheck, Sprout } from "lucide-react";
import { FeatherEye } from "./HomeSectionHeader";

const STORY_VIDEO =
  "https://videotourl.com/videos/1795802633638-337e9696-816c-4a78-a9bf-6419b4f5615d.mp4";
const STORY_POSTER = "/images/Rural%20Dairy%20Farm%20Panorama.png";

/** The storefront's existing quality promise, kept as published. */
const PILLARS = [
  { id: "sourcing", icon: Sprout, title: "Thoughtful sourcing", copy: "Handpicked from trusted farms." },
  { id: "checks", icon: ShieldCheck, title: "Strict quality checks", copy: "Multi-stage testing for purity & safety." },
  { id: "processing", icon: Leaf, title: "Careful processing", copy: "Preserving natural nutrition." },
  { id: "packaging", icon: PackageCheck, title: "Hygienic packaging", copy: "Sealed fresh for longer goodness." },
] as const;

export function HomeStory() {
  return (
    <section className="vt-section vt-story" aria-labelledby="vt-story-title">
      <div className="container">
        <div className="vt-story__head">
          <div>
            <p className="vt-eyebrow vt-eyebrow--on-dark">
              <FeatherEye className="vt-eyebrow__mark" />
              Our story
            </p>
            <h2 id="vt-story-title" className="vt-title vt-title--on-dark vt-story__title">
              Good food is the foundation of a <em>healthy, happy</em> life.
            </h2>
          </div>
          <div className="vt-story__copy">
            <p className="vt-story__lede">
              Our journey began with a simple vision: to bring authentic,
              quality food products closer to every Indian household.
            </p>
            <p className="vt-story__body">
              From everyday kitchen essentials to traditional Indian
              delicacies, we bring together quality, care and the richness of
              India&apos;s food heritage.
            </p>
            <Link href="/about-us" className="vt-button vt-button--light">
              Discover our story
              <ArrowRight size={16} strokeWidth={1.9} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <figure className="vt-story__film">
          <video
            className="vt-story__video"
            src={STORY_VIDEO}
            poster={STORY_POSTER}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            disablePictureInPicture
            disableRemotePlayback
            aria-label="Vrindavan Tattva story video"
          />
          <figcaption className="vt-story__caption">
            <FeatherEye className="vt-eyebrow__mark" />
            A little Vrindavan Tattva story
          </figcaption>
        </figure>

        <ul className="vt-story__pillars" aria-label="Our quality promise">
          {PILLARS.map(({ id, icon: Icon, title, copy }) => (
            <li key={id}>
              <span className="vt-story__pillar-icon" aria-hidden="true">
                <Icon size={18} strokeWidth={1.6} />
              </span>
              <span>
                <strong>{title}</strong>
                <span>{copy}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
