import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { BlogCard } from "@/components/website/blog-card";
import { RichContent } from "@/components/website/rich-content";
import { siteConfig } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import {
  getAllPostSlugs,
  getPostBySlug,
  getPostRedirectSlug,
  getRelatedPosts,
} from "@/services/content";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await getAllPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post not found" };

  const title = post.seo?.title || post.title;
  const description = post.seo?.description || post.excerpt || siteConfig.description;
  const image = post.seo?.ogImage || post.coverImage?.url;

  return {
    title,
    description,
    alternates: { canonical: `/blogs/${post.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/blogs/${post.slug}`,
      publishedTime: post.publishedAt,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    const current = await getPostRedirectSlug(slug);
    if (current && current !== slug) permanentRedirect(`/blogs/${current}`);
    notFound();
  }

  const related = await getRelatedPosts(post, 3);
  const url = `${siteConfig.url}/blogs/${post.slug}`;
  const description = post.seo?.description || post.excerpt || siteConfig.description;
  const image = post.seo?.ogImage || post.coverImage?.url;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description,
    image: image ? [image] : undefined,
    datePublished: post.publishedAt,
    author: { "@type": "Person", name: siteConfig.name, url: siteConfig.url },
    mainEntityOfPage: url,
  };

  const share = [
    { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${post.title} ${url}`)}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { name: "X", href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}` },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <article>
        <Container className="max-w-3xl py-12 lg:py-20">
          <Link href="/blogs" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            ← Back to Blogs
          </Link>

          {post.category && (
            <p className="mt-8 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
              {post.category.name}
            </p>
          )}
          <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
            {post.title}
          </h1>
          <p className="mt-5 text-sm text-muted-foreground">
            By {siteConfig.name} · {formatDate(post.publishedAt)} · {post.readingTime} min read
          </p>

          {post.coverImage?.url && (
            // Asal aspect ratio ma, crop hudaina
            <div className="mt-10 overflow-hidden rounded-xl border border-border bg-muted">
              <Image
                src={post.coverImage.url}
                alt={post.coverImage.alt || post.title}
                width={0}
                height={0}
                priority
                sizes="(min-width: 768px) 48rem, 100vw"
                style={{ width: "100%", height: "auto" }}
              />
            </div>
          )}

          <div className="mt-12">
            <RichContent content={post.content} />
          </div>

          {post.tags.length > 0 && (
            <ul className="mt-12 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <li key={tag._id}>
                  <Link
                    href={`/blogs?tag=${tag.slug}`}
                    className="inline-flex rounded-full border border-border px-3 py-1 text-xs text-body transition-colors hover:border-foreground hover:text-foreground"
                  >
                    #{tag.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-12 border-t border-border pt-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
              Share
            </p>
            <ul className="flex flex-wrap gap-3">
              {share.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-full border border-border px-4 py-2 text-sm text-body transition-colors hover:border-foreground hover:text-foreground"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </article>

      {related.length > 0 && (
        <Section tone="card">
          <SectionHeading eyebrow="Keep reading" title="Related articles" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <BlogCard key={item._id} post={item} />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}