import { normalizeSpaces } from "@/lib/richText";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Accordion } from "@/components/shared/Accordion";
import { ScrollToTopOnMount } from "@/components/shared/ScrollToTopOnMount";
import type { BlogDetail, BlogListCard } from "@/services/blogService";

function topicLabel(category: string) {
  return (category || "").replace(/^[^A-Za-z0-9]+/, "").trim();
}

function RelatedCard({ post }: { post: BlogListCard }) {
  const topic = topicLabel(post.category);
  return (
    <article className="blog-card">
      <Link href={post.href} className="blog-card-media" tabIndex={-1} aria-hidden="true">
        {post.image ? (
          <Image
            src={post.image}
            alt=""
            fill
            sizes="(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 31vw"
            className="blog-card-image"
          />
        ) : (
          <div className="blog-card-image blog-card-image--placeholder" aria-hidden />
        )}
      </Link>
      <div className="blog-card-content">
        <div className="blog-card-meta">
          {topic ? <span className="blog-card-category">{topic}</span> : null}
          {topic && post.date ? <span className="blog-card-dot" aria-hidden="true" /> : null}
          {post.date && <span className="blog-card-date">{post.date}</span>}
        </div>
        <h3 className="blog-card-title">
          <Link href={post.href}>{post.title}</Link>
        </h3>
        <Link href={post.href} className="blog-read-more">
          <span>Read article</span>
          <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
          <span className="sr-only">: {post.title}</span>
        </Link>
      </div>
    </article>
  );
}

export function BlogDetailContent({ blog }: { blog: BlogDetail }) {
  const faqItems = blog.faqs
    .filter((item) => item.question?.trim() && item.answer?.trim())
    .map((item, index) => ({
      id: `blog-faq-${index}`,
      question: item.question,
      answer: item.answer,
    }));

  return (
    <article className="blog-detail vt-post">
      <ScrollToTopOnMount />
      <div className="container blog-detail__inner">
        <nav className="blog-detail__breadcrumbs vt-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/blogs">Blog</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{blog.title}</span>
        </nav>

        <header className="blog-detail__header">
          {blog.category && (
            <Link
              href={`/blogs?category=${encodeURIComponent(blog.category.slug)}`}
              className="blog-detail__category"
            >
              {topicLabel(blog.category.title) || blog.category.title}
            </Link>
          )}
          <h1 className="blog-detail__title">{blog.title}</h1>
          {blog.excerpt && <p className="blog-detail__excerpt">{blog.excerpt}</p>}
          <div className="blog-detail__meta">
            {blog.date && <span>{blog.date}</span>}
            {blog.readingTime > 0 && <span>{blog.readingTime} min read</span>}
            {blog.tags.length > 0 && (
              <div className="blog-detail__tags">
                {blog.tags.map((tag) => (
                  <span key={tag.id} className="blog-detail__tag">
                    {tag.title}
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>

        {blog.image && (
          <div className="blog-detail__hero">
            <Image
              src={blog.image}
              alt={blog.imageAlt || blog.title}
              width={1600}
              height={900}
              sizes="100vw"
              style={{ width: "100%", height: "auto" }}
              priority
            />
          </div>
        )}

        <div
          className="blog-detail__content rich-html"
          dangerouslySetInnerHTML={{ __html: normalizeSpaces(blog.content) }}
        />

        {faqItems.length > 0 && (
          <section className="blog-detail__faqs">
            <h2>Frequently Asked Questions</h2>
            <Accordion items={faqItems} />
          </section>
        )}

        {blog.related.length > 0 && (
          <section className="blog-detail__related">
            <h2>Related articles</h2>
            <div className="blog-grid">
              {blog.related.map((post) => (
                <div key={post.id} className="blog-card-wrapper">
                  <RelatedCard post={post} />
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="blog-detail__back">
          <Link href="/blogs" className="vt-button vt-button--ghost blog-detail__back-link">
            <ArrowLeft size={16} strokeWidth={1.9} aria-hidden="true" />
            Back to all articles
          </Link>
        </div>
      </div>
    </article>
  );
}
