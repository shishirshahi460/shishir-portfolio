"use server";

import mongoose, { type Model } from "mongoose";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { fallbackSlug, slugify } from "@/lib/slug";
import { Blog, Category, Tag } from "@/models";

const CategoryModel = Category as unknown as Model<Record<string, unknown>>;
const TagModel = Tag as unknown as Model<Record<string, unknown>>;
const BlogModel = Blog as unknown as Model<Record<string, unknown>>;

export type TaxonomyState = { ok: boolean; message: string };

const field = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

function refresh() {
  revalidatePath("/admin/blog/taxonomy");
  revalidatePath("/admin/blog");
  revalidatePath("/blogs");
}

export async function createCategory(
  _prev: TaxonomyState,
  formData: FormData
): Promise<TaxonomyState> {
  await requireAdmin();
  const name = field(formData, "name");
  if (name.length < 2 || name.length > 60) {
    return { ok: false, message: "Name must be 2 to 60 characters." };
  }
  const slug = slugify(name) || fallbackSlug("category");

  await connectDB();
  if (await CategoryModel.exists({ kind: "blog", slug })) {
    return { ok: false, message: "A category with this name already exists." };
  }
  await CategoryModel.create({ name, slug, kind: "blog" });
  refresh();
  return { ok: true, message: "Category added." };
}

export async function createTag(_prev: TaxonomyState, formData: FormData): Promise<TaxonomyState> {
  await requireAdmin();
  const name = field(formData, "name");
  if (name.length < 2 || name.length > 40) {
    return { ok: false, message: "Name must be 2 to 40 characters." };
  }
  const slug = slugify(name) || fallbackSlug("tag");

  await connectDB();
  if (await TagModel.exists({ slug })) return { ok: false, message: "That tag already exists." };
  await TagModel.create({ name, slug });
  refresh();
  return { ok: true, message: "Tag added." };
}

export async function renameCategory(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  const name = field(formData, "name");
  if (!mongoose.isValidObjectId(id) || name.length < 2 || name.length > 60) return;

  const slug = slugify(name) || fallbackSlug("category");
  await connectDB();
  try {
    await CategoryModel.updateOne({ _id: id }, { $set: { name, slug } });
  } catch (error) {
    console.error("[taxonomy:rename]", error);
  }
  refresh();
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  if (!mongoose.isValidObjectId(id)) return;

  await connectDB();
  await BlogModel.updateMany({ category: id }, { $unset: { category: "" } });
  await CategoryModel.deleteOne({ _id: id });
  refresh();
}

export async function deleteTag(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  if (!mongoose.isValidObjectId(id)) return;

  await connectDB();
  await BlogModel.updateMany({ tags: id }, { $pull: { tags: id } });
  await TagModel.deleteOne({ _id: id });
  refresh();
}