"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import {
  fetchBlogFilters,
  fetchBlogs,
  type BlogCategoryOption,
  type BlogListCard,
} from "@/services/blogService";
import { FeatherEye } from "@/components/home/HomeSectionHeader";

function topicLabel(category: string) {
  return (category || "").replace(/^[^A-Za-z0-9]+/, "").trim();
}

function BlogCard({ post, featured = false }: { post: BlogListCard; featured?: boolean }) {
  const topic = topicLabel(post.category);
  return (
    <article className={`blog-card${featured ? " blog-card--featured" : ""}`}>
      <Link href={post.href} className="blog-card-media" tabIndex={-1} aria-hidden="true">
        {post.image ? (
          <Image
            src={post.image}
            alt=""
            fill
            sizes={featured ? "(max-width: 899px) 92vw, 58vw" : "(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 31vw"}
            className="blog-card-image"
            priority={featured}
          />
        ) : (
          <div className="blog-card-image blog-card-image--placeholder" aria-hidden />
        )}
      </Link>
      <div className="blog-card-content">
        {featured ? <p className="blog-card-flag">Featured story</p> : null}
        <div className="blog-card-meta">
          {topic ? <span className="blog-card-category">{topic}</span> : null}
          {topic && post.date ? <span className="blog-card-dot" aria-hidden="true" /> : null}
          {post.date && <span className="blog-card-date">{post.date}</span>}
          {post.readingTime > 0 && (
            <span className="blog-card-reading">{post.readingTime} min read</span>
          )}
        </div>
        {featured ? (
          <h2 className="blog-card-title">
            <Link href={post.href}>{post.title}</Link>
          </h2>
        ) : (
          <h3 className="blog-card-title">
            <Link href={post.href}>{post.title}</Link>
          </h3>
        )}
        {post.excerpt && <p className="blog-card-excerpt">{post.excerpt}</p>}
        <div className="blog-card-footer">
          <Link href={post.href} className="blog-read-more">
            <span>Read article</span>
            <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
            <span className="sr-only">: {post.title}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function BlogsPageContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "";

  const [posts, setPosts] = useState<BlogListCard[]>([]);
  const [categories, setCategories] = useState<BlogCategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [pageNumber, setPageNumber] = useState(1);
  const [count, setCount] = useState(0);
  const pageSize = 12;

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(count / pageSize)),
    [count, pageSize]
  );

  useEffect(() => {
    setCategorySlug(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    fetchBlogFilters().then(setCategories);
  }, []);

  const loadPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result = await fetchBlogs({
        pageNumber,
        pageSize,
        search,
        categorySlug: categorySlug || undefined,
      });
      setPosts(result.rows);
      setCount(result.count);
    } catch (err: unknown) {
      setPosts([]);
      setCount(0);
      setError(
        err && typeof err === "object" && "message" in err
          ? String((err as { message: string }).message)
          : "Unable to load blogs."
      );
    } finally {
      setLoading(false);
    }
  }, [pageNumber, pageSize, search, categorySlug]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setPageNumber(1);
    setSearch(searchInput.trim());
  };

  return (
    <section className="blogs-page vt-blogs">
      <div className="container blogs-page__inner">
        <header className="blogs-page__hero">
          <div className="blogs-page__intro">
            <nav className="vt-crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Blog</span>
            </nav>
            <p className="vt-eyebrow blogs-page__eyebrow">
              <FeatherEye className="vt-eyebrow__mark" />
              Stories &amp; Rituals
            </p>
            <h1 className="vt-title blogs-page__title">
              Our <em>Blog</em>
            </h1>
            <p className="vt-head__copy blogs-page__subtitle">
              Explore devotion, tradition, and everyday rasa through our latest writings.
            </p>
          </div>

          <form className="blogs-page__search" onSubmit={handleSearch} role="search">
            <Search size={18} aria-hidden />
            <label htmlFor="blogs-search" className="sr-only">
              Search articles
            </label>
            <input
              id="blogs-search"
              type="search"
              placeholder="Search articles..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
            <button type="submit" className="btn btn-outline btn-sm">
              Search
            </button>
          </form>
        </header>

        <div className="blogs-page__toolbar">
          {categories.length > 0 && (
            <div className="blogs-page__categories" role="tablist" aria-label="Blog categories">
              <button
                type="button"
                role="tab"
                aria-selected={!categorySlug}
                className={`blogs-page__chip${!categorySlug ? " is-active" : ""}`}
                onClick={() => {
                  setCategorySlug("");
                  setPageNumber(1);
                }}
              >
                All
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={categorySlug === category.slug}
                  className={`blogs-page__chip${
                    categorySlug === category.slug ? " is-active" : ""
                  }`}
                  onClick={() => {
                    setCategorySlug(category.slug);
                    setPageNumber(1);
                  }}
                >
                  {topicLabel(category.title) || category.title}
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="blogs-page__count">
          {loading ? "Loading…" : `${count} article${count === 1 ? "" : "s"}`}
        </p>

        {loading && (
          <div className="blog-grid" aria-busy="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <div className="blog-skeleton" key={`blog-skel-${index}`}>
                <div className="blog-skeleton__image" />
                <div className="blog-skeleton__line" />
                <div className="blog-skeleton__line blog-skeleton__line--short" />
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <p className="blogs-page__message blogs-page__message--error">{error}</p>
        )}

        {!loading && !error && posts.length === 0 && (
          <p className="blogs-page__message">
            No articles found. Try another search or category.
          </p>
        )}

        {!loading && !error && posts.length > 0 && (
          <>
            {pageNumber === 1 ? (
              <div className="blogs-page__featured">
                <BlogCard post={posts[0]} featured />
              </div>
            ) : null}
            {(pageNumber === 1 ? posts.slice(1) : posts).length > 0 ? (
              <div className="blog-grid">
                {(pageNumber === 1 ? posts.slice(1) : posts).map((post) => (
                  <div key={post.id} className="blog-card-wrapper">
                    <BlogCard post={post} />
                  </div>
                ))}
              </div>
            ) : null}
          </>
        )}

        {totalPages > 1 && (
          <div className="blogs-page__pagination">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={pageNumber <= 1 || loading}
              onClick={() => setPageNumber((prev) => Math.max(1, prev - 1))}
            >
              Previous
            </button>
            <span>
              Page {pageNumber} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={pageNumber >= totalPages || loading}
              onClick={() => setPageNumber((prev) => Math.min(totalPages, prev + 1))}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
