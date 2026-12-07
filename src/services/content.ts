import "server-only";
import type { Model } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import {
  Blog,
  Category,
  Certification,
  Education,
  Experience,
  Profile,
  Project,
  Service,
  Skill,
  Tag,
} from "@/models";
import {
  defaultEducation,
  defaultProfile,
  defaultServices,
  defaultSkills,
} from "@/data/defaults";
import type {
  PostsResult,
  PublicCertification,
  PublicEducation,
  PublicExperience,
  PublicPost,
  PublicProfile,
  PublicProject,
  PublicService,
  PublicSkill,
  PublicTaxonomy,
} from "@/types/content";

type AnyModel = Model<Record<string, unknown>>;
const M = (model: unknown) => model as AnyModel;

function plain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value ?? null)) as T;
}

/** Database nachale/env chhaina vane site nafutne, fallback dine */
async function safe<T>(label: string, fallback: T, fn: () => Promise<T>): Promise<T> {
  try {
    await connectDB();
    return await fn();
  } catch (error) {
    console.error(`[content:${label}]`, error instanceof Error ? error.message : error);
    return fallback;
  }
}

export const POSTS_PER_PAGE = 9;

/** Published, ra samay aayeko scheduled post */
function visiblePosts(extra: Record<string, unknown>[] = []): Record<string, unknown> {
  return {
    $and: [
      {
        $or: [
          { status: "published" },
          { status: "scheduled", scheduledFor: { $lte: new Date() } },
        ],
      },
      ...extra,
    ],
  };
}

// ── Profile ──
export function getProfile() {
  return safe<PublicProfile>("profile", defaultProfile, async () => {
    const doc = plain<Record<string, unknown> | null>(
      await M(Profile).findOne({ key: "main" }).lean()
    );
    if (!doc) return defaultProfile;
    const clean = Object.fromEntries(
      Object.entries(doc).filter(
        ([, v]) => v !== null && v !== "" && !(Array.isArray(v) && v.length === 0)
      )
    );
    return { ...defaultProfile, ...clean } as PublicProfile;
  });
}

// ── Skills ──
export function getSkills() {
  return safe<PublicSkill[]>("skills", defaultSkills, async () => {
    const docs = plain<PublicSkill[]>(
      await M(Skill).find({ visible: true }).sort({ category: 1, order: 1, name: 1 }).lean()
    );
    return docs.length ? docs : defaultSkills;
  });
}

// ── Services ──
export function getServices() {
  return safe<PublicService[]>("services", defaultServices, async () => {
    const docs = plain<PublicService[]>(
      await M(Service).find({ visible: true }).sort({ order: 1, title: 1 }).lean()
    );
    return docs.length
      ? docs.map((d) => ({ ...d, features: d.features ?? [], summary: d.summary ?? "" }))
      : defaultServices;
  });
}

// ── Education / Experience / Certifications ──
export function getEducation() {
  return safe<PublicEducation[]>("education", defaultEducation, async () => {
    const docs = plain<PublicEducation[]>(
      await M(Education).find({ visible: true }).sort({ order: 1, startDate: -1 }).lean()
    );
    return docs.length ? docs : defaultEducation;
  });
}

export function getExperience() {
  return safe<PublicExperience[]>("experience", [], async () => {
    const docs = plain<PublicExperience[]>(
      await M(Experience).find({ visible: true }).sort({ order: 1, startDate: -1 }).lean()
    );
    return docs.map((d) => ({
      ...d,
      achievements: d.achievements ?? [],
      technologies: d.technologies ?? [],
    }));
  });
}

export function getCertifications() {
  return safe<PublicCertification[]>("certifications", [], async () =>
    plain<PublicCertification[]>(
      await M(Certification).find({ visible: true }).sort({ order: 1, issueDate: -1 }).lean()
    )
  );
}

// ── Categories ──
export function getCategories(kind: "blog" | "project") {
  return safe<PublicTaxonomy[]>(`categories-${kind}`, [], async () =>
    plain<PublicTaxonomy[]>(await M(Category).find({ kind }).sort({ name: 1 }).lean())
  );
}

// ── Projects ──
function normalizeProject(p: PublicProject): PublicProject {
  return { ...p, technologies: p.technologies ?? [] };
}

export function getProjects(categorySlug?: string) {
  return safe<PublicProject[]>("projects", [], async () => {
    const filter: Record<string, unknown> = { status: "published" };
    if (categorySlug) {
      const cat = await M(Category).findOne({ kind: "project", slug: categorySlug }).lean();
      if (!cat) return [];
      filter.category = cat._id;
    }
    const docs = await M(Project)
      .find(filter)
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .populate("category", "name slug")
      .lean();
    return plain<PublicProject[]>(docs).map(normalizeProject);
  });
}

export function getFeaturedProjects(limit = 3) {
  return safe<PublicProject[]>("featured-projects", [], async () => {
    const docs = await M(Project)
      .find({ status: "published", featured: true })
      .sort({ order: 1, createdAt: -1 })
      .limit(limit)
      .populate("category", "name slug")
      .lean();
    return plain<PublicProject[]>(docs).map(normalizeProject);
  });
}

// ── Blog ──
function normalizePost(p: PublicPost): PublicPost {
  return { ...p, tags: p.tags ?? [], readingTime: p.readingTime ?? 1 };
}

export function getPosts(opts: {
  q?: string;
  category?: string;
  tag?: string;
  page?: number;
  limit?: number;
}) {
  const limit = opts.limit ?? POSTS_PER_PAGE;
  const page = Math.max(1, opts.page ?? 1);
  const empty: PostsResult = { posts: [], total: 0, page, pages: 1 };

  return safe<PostsResult>("posts", empty, async () => {
    const extra: Record<string, unknown>[] = [];
    if (opts.q) extra.push({ $text: { $search: opts.q } });
    if (opts.category) {
      const cat = await M(Category).findOne({ kind: "blog", slug: opts.category }).lean();
      if (!cat) return empty;
      extra.push({ category: cat._id });
    }
    if (opts.tag) {
      const tag = await M(Tag).findOne({ slug: opts.tag }).lean();
      if (!tag) return empty;
      extra.push({ tags: tag._id });
    }
    const filter = visiblePosts(extra);

    const [docs, total] = await Promise.all([
      M(Blog)
        .find(filter)
        .sort({ publishedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select("-content -contentText")
        .populate("category", "name slug")
        .populate("tags", "name slug")
        .lean(),
      M(Blog).countDocuments(filter),
    ]);
    return {
      posts: plain<PublicPost[]>(docs).map(normalizePost),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
    };
  });
}

export function getFeaturedPosts(limit = 2) {
  return safe<PublicPost[]>("featured-posts", [], async () => {
    const docs = await M(Blog)
      .find(visiblePosts([{ featured: true }]))
      .sort({ publishedAt: -1 })
      .limit(limit)
      .select("-content -contentText")
      .populate("category", "name slug")
      .populate("tags", "name slug")
      .lean();
    return plain<PublicPost[]>(docs).map(normalizePost);
  });
}

export function getPostBySlug(slug: string) {
  return safe<PublicPost | null>("post", null, async () => {
    const doc = await M(Blog)
      .findOne(visiblePosts([{ slug }]))
      .populate("category", "name slug")
      .populate("tags", "name slug")
      .lean();
    return doc ? normalizePost(plain<PublicPost>(doc)) : null;
  });
}

export function getRelatedPosts(post: PublicPost, limit = 3) {
  return safe<PublicPost[]>("related", [], async () => {
    const or: Record<string, unknown>[] = [];
    if (post.category) or.push({ category: post.category._id });
    if (post.tags.length) or.push({ tags: { $in: post.tags.map((t) => t._id) } });
    if (!or.length) return [];
    const docs = await M(Blog)
      .find(visiblePosts([{ _id: { $ne: post._id } }, { $or: or }]))
      .sort({ publishedAt: -1 })
      .limit(limit)
      .select("-content -contentText")
      .populate("category", "name slug")
      .populate("tags", "name slug")
      .lean();
    return plain<PublicPost[]>(docs).map(normalizePost);
  });
}

export function getAllPostSlugs() {
  return safe<string[]>("slugs", [], async () => {
    const docs = plain<{ slug: string }[]>(
      await M(Blog).find(visiblePosts()).select("slug").lean()
    );
    return docs.map((d) => d.slug);
  });
}
/** Purano slug bata post ko abako slug khojne (redirect ko lagi) */
export function getPostRedirectSlug(slug: string) {
  return safe<string | null>("post-redirect", null, async () => {
    const doc = plain<{ slug?: string } | null>(
      await M(Blog)
        .findOne(visiblePosts([{ slugHistory: slug }]))
        .select("slug")
        .lean()
    );
    return doc?.slug ?? null;
  });
}