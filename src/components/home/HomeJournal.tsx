import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BlogListCard } from "@/services/blogService";

/** Category names may carry a leading emoji; the homepage shows the words only. */
function topicLabel(category: string) {
  return category.replace(/^[^A-Za-z0-9]+/, "").trim();
}

type HomeJournalProps = {
  posts: BlogListCard[];
};

/**
 * Desktop shows three articles; tablet (two columns) and the mobile swipe
 * rail show a fourth so neither leaves an orphaned card.
 */
const ARTICLE_COUNT = 4;

export function HomeJournal({ posts }: HomeJournalProps) {
  const articles = posts.slice(0, ARTICLE_COUNT);
  if (articles.length === 0) return null;

  return (
    <section className="vt-section vt-journal" aria-labelledby="vt-journal-title">
      <div className="container">
        <header className="vt-journal__head">
          <div>
            <p className="vt-journal__kicker">Stories, recipes &amp; traditions</p>
            <h2 id="vt-journal-title" className="vt-journal__title">
              Our Blog
            </h2>
          </div>
          <Link href="/blogs" className="vt-journal__all">
            <span>View All Blogs</span>
            <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
          </Link>
        </header>

        <ul className="vt-journal__grid">
          {articles.map((post) => {
            const topic = topicLabel(post.category || "");
            return (
              <li key={post.id} className="vt-article">
                <Link href={post.href} className="vt-article__link">
                  <span className="vt-article__media">
                    {post.image ? (
                      <Image
                        src={post.image}
                        alt={post.imageAlt || post.title}
                        fill
                        sizes="(max-width: 767px) 80vw, (max-width: 1023px) 46vw, 31vw"
                        className="vt-article__image"
                      />
                    ) : null}
                  </span>
                  <span className="vt-article__meta">
                    {topic ? <span className="vt-article__topic">{topic}</span> : null}
                    {topic && post.date ? (
                      <span className="vt-article__dot" aria-hidden="true" />
                    ) : null}
                    {post.date ? <span>{post.date}</span> : null}
                  </span>
                  <span className="vt-article__title">{post.title}</span>
                  <span className="vt-article__read">
                    <span className="vt-article__read-label">Read Article</span>
                    <ArrowUpRight
                      className="vt-article__arrow"
                      size={15}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
