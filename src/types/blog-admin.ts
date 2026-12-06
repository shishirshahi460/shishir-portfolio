export type PostStatus = "draft" | "published" | "scheduled";

export type AdminPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: unknown;
  status: PostStatus;
  publishedAt: string;
  scheduledFor: string;
  featured: boolean;
  categoryId: string;
  tags: string[];
  cover: { url: string; publicId: string; alt: string };
  seo: { title: string; description: string; ogImage: string };
};

export type PostRow = {
  id: string;
  title: string;
  slug: string;
  status: PostStatus;
  featured: boolean;
  category: string;
  publishedAt: string;
  scheduledFor: string;
  updatedAt: string;
};

export type TaxonomyItem = { id: string; name: string; slug: string; count: number };