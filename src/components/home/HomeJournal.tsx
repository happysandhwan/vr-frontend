import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import type { BlogListCard } from "@/services/blogService";
import { HomeSectionHeader } from "./HomeSectionHeader";

function Meta({ post }: { post: BlogListCard }) {
  return (
    <span className="vt-post__meta">
      {post.category ? <span className="vt-post__tag">{post.category}</span> : null}
      {post.date ? <span>{post.date}</span> : null}
      {post.readingTime > 0 ? (
        <span className="vt-post__time">
          <Clock size={12} strokeWidth={2} aria-hidden="true" />
          {post.readingTime} min read
        </span>
      ) : null}
    </span>
  );
}

function PostImage({ post, sizes }: { post: BlogListCard; sizes: string }) {
  return (
    <span className="vt-post__media">
      {post.image ? (
        <Image
          src={post.image}
          alt={post.imageAlt || post.title}
          fill
          sizes={sizes}
          className="vt-post__image"
        />
      ) : null}
    </span>
  );
}

export function HomeJournal({ posts }: { posts: BlogListCard[] }) {
  if (posts.length === 0) return null;
  const [lead, ...others] = posts;
  const list = others.slice(0, 3);

  return (
    <section className="vt-section vt-journal" aria-labelledby="vt-journal-title">
      <div className="container">
        <HomeSectionHeader
          id="vt-journal-title"
          eyebrow="Our blog"
          title={
            <>
              Notes from the <em>kitchen</em> &amp; beyond
            </>
          }
          description="Recipes, food traditions, wellness guides and buying advice from the Vrindavan Tattva journal."
          action={{ href: "/blogs", label: "Read the blog" }}
        />

        <div className="vt-journal__layout">
          <Link href={lead.href} className="vt-post vt-post--lead">
            <PostImage post={lead} sizes="(max-width: 899px) 92vw, 50vw" />
            <span className="vt-post__body">
              <Meta post={lead} />
              <span className="vt-post__title">{lead.title}</span>
              {lead.excerpt ? <span className="vt-post__excerpt">{lead.excerpt}</span> : null}
              <span className="vt-post__more">
                Read article
                <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
              </span>
            </span>
          </Link>

          {list.length > 0 ? (
            <ul className="vt-journal__list">
              {list.map((post) => (
                <li key={post.id}>
                  <Link href={post.href} className="vt-post vt-post--row">
                    <PostImage post={post} sizes="(max-width: 899px) 34vw, 14vw" />
                    <span className="vt-post__body">
                      <Meta post={post} />
                      <span className="vt-post__title">{post.title}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
