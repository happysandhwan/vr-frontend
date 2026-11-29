import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  SectionHeading,
  type SectionHeadingProps,
} from "@/components/shared/SectionHeading";
import { HomeSectionSlider } from "@/components/shared/HomeSectionSlider";
import { BlogCard } from "@/components/cards/BlogCard";


type BlogPost = {
  id: number;
  category: string;
  date: string;
  title: string;
  excerpt: string;
  image: string;
  href: string;
};

export function BlogSection({
  posts,
  heading,
  viewAllLink = "/blogs",
  viewAllLabel,
}: {
  posts: BlogPost[];
  heading: SectionHeadingProps;
  viewAllLink?: string;
  viewAllLabel?: string;
}) {
  const buttonLabel = viewAllLabel?.trim() || "View All Articles";
  return (
    <section className="section home-section blog-section">
      <div className="container">
        <SectionHeading {...heading} />
        <HomeSectionSlider
          label="Latest articles"
          className="home-section-slider--blogs"
        >
          {posts.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </HomeSectionSlider>
        {viewAllLink ? (
          <div className="home-section__actions">
            <Link href={viewAllLink} className="home-section__view-all">
              {buttonLabel}
              <ArrowRight size={16} strokeWidth={1.75} />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
