"use server";

import mongoose, { type Model } from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { extractText, sanitizeDoc } from "@/lib/rich-text";
import { fallbackSlug, slugify } from "@/lib/slug";
import { Blog, Tag } from "@/models";
import { postSchema } from "@/schemas/blog";

const BlogModel = Blog as unknown as Model<Record<string, unknown>>;
const TagModel = Tag as unknown as Model<Record<string, unknown>>;

export type PostFormState = {
  ok: boolean;
  message: string;
  id?: number;
  errors?: Record<string, string[] | undefined>;
};

const field = (formData: FormData, key: string) => String(formData.get(key) ?? "");

function refresh(...slugs: string[]) {
  revalidatePath("/");
  revalidatePath("/blogs");
  revalidatePath("/sitemap.xml");
  for (const slug of slugs) if (slug) revalidatePath(`/blogs/${slug}`);
  revalidatePath("/admin/blog");
}

async function resolveTags(raw: string) {
  const names = [...new Set(raw.split(",").map((t) => t.trim()).filter(Boolean))].slice(0, 10);
  const ids: string[] = [];
  for (const name of names) {
    const slug = slugify(name) || fallbackSlug("tag");
    const tag = await TagModel.findOneAndUpdate(
      { slug },
      { $setOnInsert: { name: name.slice(0, 40), slug } },
      { upsert: true, new: true }
    );
    if (tag) ids.push(String(tag._id));
  }
  return ids;
}

async function uniqueSlug(base: string, excludeId?: string) {
  let candidate = base;
  for (let n = 2; n < 50; n++) {
    const taken = await BlogModel.exists({
      slug: candidate,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    });
    if (!taken) return candidate;
    candidate = `${base}-${n}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function saveBlogPost(
  _prev: PostFormState,
  formData: FormData
): Promise<PostFormState> {
  const admin = await requireAdmin();
  const stamp = Date.now();

  const parsed = postSchema.safeParse({
    id: field(formData, "id"),
    title: field(formData, "title"),
    slug: field(formData, "slug"),
    excerpt: field(formData, "excerpt"),
    content: field(formData, "content"),
    categoryId: field(formData, "categoryId"),
    tags: field(formData, "tags"),
    coverUrl: field(formData, "coverUrl"),
    coverPublicId: field(formData, "coverPublicId"),
    coverAlt: field(formData, "coverAlt"),
    status: field(formData, "status"),
    publishedAt: field(formData, "publishedAt"),
    scheduledFor: field(formData, "scheduledFor"),
    seoTitle: field(formData, "seoTitle"),
    seoDescription: field(formData, "seoDescription"),
    seoOgImage: field(formData, "seoOgImage"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      id: stamp,
      message: "Please fix the highlighted fields.",
      errors: z.flattenError(parsed.error).fieldErrors,
    };
  }
  const data = parsed.data;
  const featured = field(formData, "featured") === "on";

  // Editor ko content: server ma sanitize
  let doc = null;
  try {
    doc = sanitizeDoc(JSON.parse(data.content));
  } catch {
    doc = null;
  }
  if (!doc) return { ok: false, id: stamp, message: "The content is not valid." };
  const contentText = extractText(doc);

  if (data.status !== "draft" && contentText.length < 20) {
    return { ok: false, id: stamp, message: "Add some content before publishing." };
  }
  if (data.status === "scheduled" && !data.scheduledFor) {
    return {
      ok: false,
      id: stamp,
      message: "Choose a date and time to schedule this post.",
      errors: { scheduledFor: ["Required for scheduled posts"] },
    };
  }

  await connectDB();

  const editing = data.id !== "" && mongoose.isValidObjectId(data.id);
  const existing = editing ? await BlogModel.findById(data.id) : null;
  if (editing && !existing) return { ok: false, id: stamp, message: "Post not found." };

  // Slug
  let slug: string;
  if (data.slug) {
    const taken = await BlogModel.exists({
      slug: data.slug,
      ...(existing ? { _id: { $ne: existing._id } } : {}),
    });
    if (taken) {
      return {
        ok: false,
        id: stamp,
        message: "That slug is already used by another post.",
        errors: { slug: ["Already in use"] },
      };
    }
    slug = data.slug;
  } else {
    slug = await uniqueSlug(slugify(data.title) || fallbackSlug(), existing ? String(existing._id) : undefined);
  }

  const tagIds = await resolveTags(data.tags);
  const scheduledFor = data.scheduledFor ? new Date(data.scheduledFor) : undefined;
  const chosenPublishedAt = data.publishedAt ? new Date(data.publishedAt) : undefined;
  const previousPublishedAt = existing?.get("publishedAt") as Date | undefined;

  let publishedAt: Date | undefined;
  if (data.status === "scheduled") publishedAt = scheduledFor;
  else if (data.status === "published") publishedAt = chosenPublishedAt ?? previousPublishedAt ?? new Date();
  else publishedAt = chosenPublishedAt ?? previousPublishedAt;

  const payload = {
    title: data.title,
    slug,
    excerpt: data.excerpt || undefined,
    content: doc,
    contentText,
    category: mongoose.isValidObjectId(data.categoryId) ? data.categoryId : undefined,
    tags: tagIds,
    coverImage: data.coverUrl
      ? { url: data.coverUrl, publicId: data.coverPublicId || undefined, alt: data.coverAlt }
      : undefined,
    status: data.status,
    publishedAt,
    scheduledFor: data.status === "scheduled" ? scheduledFor : undefined,
    featured,
    seo: {
      title: data.seoTitle || undefined,
      description: data.seoDescription || undefined,
      ogImage: data.seoOgImage || undefined,
    },
  };

  try {
    if (existing) {
      const oldSlug = String(existing.get("slug") ?? "");
      if (oldSlug && oldSlug !== slug) {
        const history = ((existing.get("slugHistory") as string[] | undefined) ?? []).filter((s) => s !== slug);
        existing.set("slugHistory", [...new Set([...history, oldSlug])]);
      }
      existing.set(payload);
      existing.markModified("content");
      await existing.save();
      refresh(slug, oldSlug);
      return { ok: true, id: stamp, message: "Saved." };
    }

    const created = await BlogModel.create({ ...payload, author: admin.id });
    refresh(slug);
    redirect(`/admin/blog/${String(created._id)}?created=1`);
  } catch (error) {
    // redirect() ek special error ho, tyo pheri phyaknus
    if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
    if (typeof error === "object" && error && "digest" in error) throw error;
    console.error("[blog:save]", error);
    return { ok: false, id: stamp, message: "Could not save the post. Please try again." };
  }
}

export async function setPostStatus(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  const status = field(formData, "status");
  if (!mongoose.isValidObjectId(id) || !["draft", "published"].includes(status)) return;

  await connectDB();
  const post = await BlogModel.findById(id);
  if (!post) return;
  post.set("status", status);
  if (status === "published" && !post.get("publishedAt")) post.set("publishedAt", new Date());
  post.set("scheduledFor", undefined);
  await post.save();
  refresh(String(post.get("slug") ?? ""));
}

export async function toggleFeatured(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  if (!mongoose.isValidObjectId(id)) return;

  await connectDB();
  const post = await BlogModel.findById(id);
  if (!post) return;
  post.set("featured", !post.get("featured"));
  await post.save();
  refresh(String(post.get("slug") ?? ""));
}

export async function deleteBlogPost(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  if (!mongoose.isValidObjectId(id)) return;

  await connectDB();
  const post = await BlogModel.findByIdAndDelete(id);
  if (post) refresh(String(post.get("slug") ?? ""));
  redirect("/admin/blog");
}