import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import type { PublicPost } from "@/types/content";

export function BlogCard({ post }: { post: PublicPost }) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/40"
    >
      {post.coverImage?.url && (
        // object-contain: image kahile crop hudaina, 16:9 image pura bharchha
        <div className="relative aspect-video w-full bg-muted">
          <Image
            src={post.coverImage.url}
            alt={post.coverImage.alt || post.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-contain"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        {post.category && (
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {post.category.name}
          </p>
        )}
        <h3 className="mt-2 line-clamp-2 text-lg font-semibold leading-snug">{post.title}</h3>
        {post.excerpt && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>
        )}
        <p className="mt-auto pt-5 text-xs text-muted-foreground">
          {formatDate(post.publishedAt)} · {post.readingTime} min read
        </p>
      </div>
    </Link>
  );
}