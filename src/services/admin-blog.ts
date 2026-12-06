import "server-only";
import mongoose, { type Model } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Blog, Category, Tag } from "@/models";
import type { AdminPost, PostRow, PostStatus, TaxonomyItem } from "@/types/blog-admin";

type AnyModel = Model<Record<string, unknown>>;
const M = (model: unknown) => model as AnyModel;

function plain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value ?? null)) as T;
}

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const ADMIN_POSTS_PER_PAGE = 15;

type RawRow = {
  _id: string;
  title: string;
  slug: string;
  status: PostStatus;
  featured?: boolean;
  category?: { name?: string } | null;
  publishedAt?: string;
  scheduledFor?: string;
  updatedAt: string;
};

export async function listAdminPosts(opts: { q?: string; status?: string; page: number }) {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (opts.status) filter.status = opts.status;
  if (opts.q) filter.title = { $regex: escapeRegex(opts.q.slice(0, 80)), $options: "i" };

  const [docs, total, all, published, draft, scheduled] = await Promise.all([
    M(Blog)
      .find(filter)
      .sort({ updatedAt: -1 })
      .skip((opts.page - 1) * ADMIN_POSTS_PER_PAGE)
      .limit(ADMIN_POSTS_PER_PAGE)
      .select("title slug status featured publishedAt scheduledFor updatedAt category")
      .populate("category", "name")
      .lean(),
    M(Blog).countDocuments(filter),
    M(Blog).countDocuments(),
    M(Blog).countDocuments({ status: "published" }),
    M(Blog).countDocuments({ status: "draft" }),
    M(Blog).countDocuments({ status: "scheduled" }),
  ]);

  const rows: PostRow[] = plain<RawRow[]>(docs).map((d) => ({
    id: d._id,
    title: d.title,
    slug: d.slug,
    status: d.status,
    featured: Boolean(d.featured),
    category: d.category?.name ?? "",
    publishedAt: d.publishedAt ?? "",
    scheduledFor: d.scheduledFor ?? "",
    updatedAt: d.updatedAt,
  }));

  return {
    rows,
    total,
    pages: Math.max(1, Math.ceil(total / ADMIN_POSTS_PER_PAGE)),
    counts: { all, published, draft, scheduled },
  };
}

type RawPost = {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: unknown;
  status: PostStatus;
  publishedAt?: string;
  scheduledFor?: string;
  featured?: boolean;
  category?: string;
  tags?: { name: string }[];
  coverImage?: { url?: string; publicId?: string; alt?: string };
  seo?: { title?: string; description?: string; ogImage?: string };
};

export async function getAdminPost(id: string): Promise<AdminPost | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  await connectDB();
  const doc = plain<RawPost | null>(await M(Blog).findById(id).populate("tags", "name").lean());
  if (!doc) return null;

  return {
    id: doc._id,
    title: doc.title,
    slug: doc.slug,
    excerpt: doc.excerpt ?? "",
    content: doc.content ?? null,
    status: doc.status,
    publishedAt: doc.publishedAt ?? "",
    scheduledFor: doc.scheduledFor ?? "",
    featured: Boolean(doc.featured),
    categoryId: doc.category ?? "",
    tags: (doc.tags ?? []).map((t) => t.name),
    cover: {
      url: doc.coverImage?.url ?? "",
      publicId: doc.coverImage?.publicId ?? "",
      alt: doc.coverImage?.alt ?? "",
    },
    seo: {
      title: doc.seo?.title ?? "",
      description: doc.seo?.description ?? "",
      ogImage: doc.seo?.ogImage ?? "",
    },
  };
}

type Counted = { _id: unknown; n: number };
type RawTaxonomy = { _id: string; name: string; slug: string };

export async function getTaxonomy(): Promise<{ categories: TaxonomyItem[]; tags: TaxonomyItem[] }> {
  await connectDB();
  const [cats, tags, catCounts, tagCounts] = await Promise.all([
    M(Category).find({ kind: "blog" }).sort({ name: 1 }).lean(),
    M(Tag).find().sort({ name: 1 }).lean(),
    M(Blog).aggregate([{ $group: { _id: "$category", n: { $sum: 1 } } }]),
    M(Blog).aggregate([{ $unwind: "$tags" }, { $group: { _id: "$tags", n: { $sum: 1 } } }]),
  ]);

  const toMap = (rows: Counted[]) => new Map(rows.map((r) => [String(r._id), r.n]));
  const catMap = toMap(catCounts as Counted[]);
  const tagMap = toMap(tagCounts as Counted[]);

  return {
    categories: plain<RawTaxonomy[]>(cats).map((c) => ({
      id: c._id,
      name: c.name,
      slug: c.slug,
      count: catMap.get(c._id) ?? 0,
    })),
    tags: plain<RawTaxonomy[]>(tags).map((t) => ({
      id: t._id,
      name: t.name,
      slug: t.slug,
      count: tagMap.get(t._id) ?? 0,
    })),
  };
}