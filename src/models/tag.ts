import { Schema, model, models, type InferSchemaType } from "mongoose";
import { slugField } from "./_shared";

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    slug: { ...slugField, unique: true },
  },
  { timestamps: true }
);

export type TagDoc = InferSchemaType<typeof schema>;
export const Tag = models.Tag || model("Tag", schema);
