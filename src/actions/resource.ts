"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { getResource, parseResourceForm } from "@/lib/resources";
import { fallbackSlug, slugify } from "@/lib/slug";
import { categoryModel, getModel } from "@/models/registry";

export type ResourceState = {
  ok: boolean;
  message: string;
  id?: number;
  errors?: Record<string, string>;
};

/** "a.b" jasto path lai nested object ma */
function expand(flat: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [path, value] of Object.entries(flat)) {
    if (value === undefined) continue;
    const parts = path.split(".");
    let cursor = out;
    for (const part of parts.slice(0, -1)) {
      const next = (cursor[part] ?? {}) as Record<string, unknown>;
      cursor[part] = next;
      cursor = next;
    }
    cursor[parts[parts.length - 1]] = value;
  }
  return out;
}

export async function saveResource(
  key: string,
  _prev: ResourceState,
  formData: FormData
): Promise<ResourceState> {
  await requireAdmin();
  const stamp = Date.now();

  const cfg = getResource(key);
  if (!cfg) return { ok: false, id: stamp, message: "Unknown section." };

  const { data, errors } = parseResourceForm(cfg, formData);
  if (Object.keys(errors).length > 0) {
    return { ok: false, id: stamp, message: "Please fix the highlighted fields.", errors };
  }

  await connectDB();
  const Model = getModel(cfg.model);
  const id = String(formData.get("__id") ?? "");
  const editing = !cfg.singleton && mongoose.isValidObjectId(id);

  // Slug (unique)
  if (cfg.slugField) {
    const given = typeof data[cfg.slugField] === "string" ? (data[cfg.slugField] as string) : "";
    let slug =
      given ||
      slugify(String(data[cfg.titleField ?? ""] ?? "")) ||
      fallbackSlug(cfg.key);
    const taken = await Model.exists({
      [cfg.slugField]: slug,
      ...(editing ? { _id: { $ne: id } } : {}),
    });
    if (taken) {
      if (given) {
        return {
          ok: false,
          id: stamp,
          message: "That slug is already in use.",
          errors: { [cfg.slugField]: "Already in use" },
        };
      }
      slug = `${slug}-${Date.now().toString(36)}`;
    }
    data[cfg.slugField] = slug;
  }

  // Project category: naam bata (nabhaye aafai banaune)
  for (const field of cfg.fields) {
    if (field.type !== "categoryName") continue;
    const name = data[field.name];
    if (typeof name === "string" && name) {
      const slug = slugify(name) || fallbackSlug("category");
      const category = await categoryModel.findOneAndUpdate(
        { kind: field.categoryKind, slug },
        { $setOnInsert: { name } },
        { upsert: true, new: true }
      );
      data[field.name] = category?._id;
    } else {
      data[field.name] = undefined;
    }
  }

  const set: Record<string, unknown> = {};
  const unset: Record<string, ""> = {};
  for (const field of cfg.fields) {
    const value = data[field.name];
    if (value === undefined) unset[field.name] = "";
    else set[field.name] = value;
  }

  try {
    if (cfg.singleton) {
      await Model.findOneAndUpdate(
        { key: "main" },
        {
          $set: set,
          ...(Object.keys(unset).length ? { $unset: unset } : {}),
          $setOnInsert: { key: "main" },
        },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
      );
    } else if (editing) {
      const updated = await Model.findByIdAndUpdate(
        id,
        { $set: set, ...(Object.keys(unset).length ? { $unset: unset } : {}) },
        { new: true, runValidators: true }
      );
      if (!updated) return { ok: false, id: stamp, message: "Item not found." };
    } else {
      await Model.create(expand(set));
    }
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return { ok: false, id: stamp, message: "An entry with the same name already exists." };
    }
    console.error("[resource:save]", cfg.key, error);
    return { ok: false, id: stamp, message: "Could not save. Please try again." };
  }

  for (const path of cfg.revalidate) revalidatePath(path);
  if (cfg.singleton) revalidatePath("/", "layout");
  revalidatePath(`/admin/${cfg.key}`);

  if (cfg.singleton || editing) return { ok: true, id: stamp, message: "Saved." };
  redirect(`/admin/${cfg.key}?saved=1`);
}

export async function deleteResource(key: string, formData: FormData) {
  await requireAdmin();
  const cfg = getResource(key);
  const id = String(formData.get("id") ?? "");
  if (!cfg || cfg.singleton || !mongoose.isValidObjectId(id)) return;

  await connectDB();
  await getModel(cfg.model).findByIdAndDelete(id);

  for (const path of cfg.revalidate) revalidatePath(path);
  revalidatePath(`/admin/${cfg.key}`);
  redirect(`/admin/${cfg.key}`);
}