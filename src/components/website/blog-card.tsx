import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import type { PublicPost } from "@/types/content";

export function BlogCard({ post }: { post: PublicPost }) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary"
    >
      {post.coverImage?.url && (
        <div className="relative aspect-video">
          <Image
            src={post.coverImage.url}
            alt={post.coverImage.alt || post.title}
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        {post.category && (
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            {post.category.name}
          </p>
        )}
        <h3 className="mt-2 line-clamp-2 text-lg font-semibold leading-snug transition-colors group-hover:text-primary">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>
        )}
        <p className="mt-auto pt-4 text-xs text-muted-foreground">
          {formatDate(post.publishedAt)} · {post.readingTime} min read
        </p>
      </div>
    </Link>
  );
}