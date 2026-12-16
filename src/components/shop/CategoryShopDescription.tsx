import { normalizeSpaces } from "@/lib/richText";

type CategoryShopDescriptionProps = {
  name: string;
  description: string;
};

/** Server-rendered category SEO description below the product grid. */
export function CategoryShopDescription({
  name,
  description,
}: CategoryShopDescriptionProps) {
  const text = description.trim();
  if (!text || !text.replace(/<[^>]*>/g, "").trim()) return null;

  const isHtml = /<[a-z][\s\S]*>/i.test(text);

  return (
    <section className="vt-shop-desc" aria-label={`${name} description`}>
      <div className="container">
        {isHtml ? (
          <div className="rich-html store-catalog__category-description">
            <div
              className="ql-editor rich-html store-catalog__category-description-body"
              dangerouslySetInnerHTML={{ __html: normalizeSpaces(text) }}
            />
          </div>
        ) : (
          <p className="store-catalog__category-description store-catalog__category-description-copy">
            {text}
          </p>
        )}
      </div>
    </section>
  );
}
