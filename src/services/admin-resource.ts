import "server-only";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import type { ResourceConfig } from "@/lib/resources";
import { categoryModel, getModel } from "@/models/registry";

function plain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value ?? null)) as T;
}

type Row = Record<string, unknown>;

const hasCategory = (cfg: ResourceConfig) => cfg.fields.some((f) => f.type === "categoryName");

export async function listResource(cfg: ResourceConfig) {
  await connectDB();
  const query = getModel(cfg.model)
    .find()
    .sort(cfg.sort ?? { createdAt: -1 })
    .limit(200);
  const docs = hasCategory(cfg) ? await query.populate("category", "name").lean() : await query.lean();
  return plain<Row[]>(docs);
}

export async function getResourceDoc(cfg: ResourceConfig, id: string) {
  if (!mongoose.isValidObjectId(id)) return null;
  await connectDB();
  const query = getModel(cfg.model).findById(id);
  const doc = hasCategory(cfg) ? await query.populate("category", "name").lean() : await query.lean();
  return plain<Row | null>(doc);
}

export async function getSingleton(cfg: ResourceConfig) {
  await connectDB();
  return plain<Row | null>(await getModel(cfg.model).findOne({ key: "main" }).lean());
}

export async function getCategorySuggestions(kind: string) {
  await connectDB();
  const docs = plain<{ name: string }[]>(
    await categoryModel.find({ kind }).sort({ name: 1 }).select("name").lean()
  );
  return docs.map((d) => d.name);
}