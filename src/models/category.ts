import { Schema, model, models, type InferSchemaType } from "mongoose";
import { slugField } from "./_shared";

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: slugField,
    kind: { type: String, enum: ["blog", "project"], required: true, default: "blog" },
    description: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

schema.index({ kind: 1, slug: 1 }, { unique: true });
schema.index({ kind: 1, name: 1 });

export type CategoryDoc = InferSchemaType<typeof schema>;
export const Category = models.Category || model("Category", schema);
