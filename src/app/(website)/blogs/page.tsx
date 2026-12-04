import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { PageHeader, Section } from "@/components/ui/section";
import { BlogCard } from "@/components/website/blog-card";
import { cn } from "@/lib/utils";
import { getCategories, getFeaturedPosts, getPosts } from "@/services/content";

export const metadata: Metadata = {
  title: "Blogs",
  description:
    "Thoughts, lessons and stories from Shishir Shahi on technology, career and education.",
  alternates: { canonical: "/blogs" },
};

type SearchParams = { q?: string; category?: string; tag?: string; page?: string };

const chip = (active: boolean) =>
  cn(
    "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border text-body hover:border-primary hover:text-primary"
  );

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const q = sp.q?.trim().slice(0, 80) || undefined;
  const filtered = Boolean(q || sp.category || sp.tag);

  const [result, categories, featured] = await Promise.all([
    getPosts({ q, category: sp.category, tag: sp.tag, page }),
    getCategories("blog"),
    page === 1 && !filtered ? getFeaturedPosts(2) : Promise.resolve([]),
  ]);

  const featuredIds = new Set(featured.map((p) => p._id));
  const posts = result.posts.filter((p) => !featuredIds.has(p._id));

  return (
    <>
      <PageHeader
        eyebrow="Blog"
        title="Blogs"
        description="Thoughts, lessons and stories on technology, career and education."
      />
      <Section>
        <form action="/blogs" method="get" role="search" className="relative max-w-md">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search blogs..."
            aria-label="Search blogs"
            className="w-full rounded-full border border-input bg-card py-2.5 pl-11 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </form>

        {categories.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/blogs" className={chip(!sp.category)}>
              All
            </Link>
            {categories.map((c) => (
              <Link key={c._id} href={`/blogs?category=${c.slug}`} className={chip(sp.category === c.slug)}>
                {c.name}
              </Link>
            ))}
          </div>
        )}

        {featured.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-primary">Featured</h2>
            <div className="grid gap-6 lg:grid-cols-2">
              {featured.map((post) => (
                <BlogCard key={post._id} post={post} />
              ))}
            </div>
          </div>
        )}

        <div className="mt-10">
          {posts.length === 0 && featured.length === 0 ? (
            <EmptyState
              title={filtered ? "No posts match your search" : "No posts yet"}
              description={
                filtered
                  ? "Try a different keyword or clear the filters."
                  : "New posts will appear here soon."
              }
              action={
                filtered ? (
                  <Link href="/blogs" className="text-sm font-medium text-primary hover:underline">
                    Clear filters
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <BlogCard key={post._id} post={post} />
              ))}
            </div>
          )}
        </div>

        <Pagination
          page={result.page}
          pages={result.pages}
          basePath="/blogs"
          params={{ q, category: sp.category, tag: sp.tag }}
        />
      </Section>
    </>
  );
}