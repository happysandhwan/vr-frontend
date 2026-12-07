import { Star } from "lucide-react";
import { HomeSectionHeader } from "./HomeSectionHeader";

export type HomeReview = {
  id: number;
  rating: number;
  text: string;
  userName: string;
  productName: string;
  createdAt: string;
};

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  year: "numeric",
});

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : dateFormatter.format(date);
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function productLabel(name: string) {
  return name.replace(/^\s*vrindavan\s+(tattva|rasa)\s+/i, "").replace(/\s+/g, " ").trim();
}

function Stars({ rating, size }: { rating: number; size: number }) {
  const value = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className="vt-stars" role="img" aria-label={`Rated ${value} out of 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={size}
          strokeWidth={1.6}
          className={index < value ? "is-on" : undefined}
          fill={index < value ? "currentColor" : "none"}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function ReviewMeta({ review }: { review: HomeReview }) {
  const date = formatDate(review.createdAt);
  return (
    <figcaption className="vt-review__meta">
      <span className="vt-review__avatar" aria-hidden="true">
        {initials(review.userName) || "★"}
      </span>
      <span className="vt-review__who">
        <strong>{review.userName}</strong>
        {review.productName ? (
          <span>
            on {productLabel(review.productName)}
            {date ? ` · ${date}` : ""}
          </span>
        ) : date ? (
          <span>{date}</span>
        ) : null}
      </span>
    </figcaption>
  );
}

export function HomeReviews({ reviews }: { reviews: HomeReview[] }) {
  if (reviews.length === 0) return null;
  const [featured, ...rest] = reviews;

  return (
    <section className="vt-section vt-reviews" aria-labelledby="vt-reviews-title">
      <div className="container">
        <HomeSectionHeader
          id="vt-reviews-title"
          eyebrow="Customer reviews"
          title={
            <>
              Loved by our <em>customers</em>
            </>
          }
          description="What customers are saying about the products they have tried."
        />

        <div className={`vt-reviews__layout${rest.length === 0 ? " is-single" : ""}`}>
          <figure className="vt-review vt-review--featured">
            <span className="vt-review__mark" aria-hidden="true">
              &ldquo;
            </span>
            <Stars rating={featured.rating} size={18} />
            <blockquote className="vt-review__quote">
              <p>{featured.text}</p>
            </blockquote>
            <ReviewMeta review={featured} />
          </figure>

          {rest.length > 0 ? (
            <div className="vt-reviews__list">
              {rest.map((review) => (
                <figure key={review.id} className="vt-review">
                  <Stars rating={review.rating} size={14} />
                  <blockquote className="vt-review__quote">
                    <p>{review.text}</p>
                  </blockquote>
                  <ReviewMeta review={review} />
                </figure>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
