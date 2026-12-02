import { Schema, model, models, type InferSchemaType } from "mongoose";
import { slugField, imageSchema, httpUrl } from "./_shared";

const schema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { ...slugField, unique: true },
    summary: { type: String, trim: true, maxlength: 300 },
    description: { type: String, trim: true, maxlength: 5000 },
    coverImage: imageSchema,
    images: [imageSchema],
    technologies: [{ type: String, trim: true, maxlength: 40 }],
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    githubUrl: { type: String, trim: true, maxlength: 500, validate: httpUrl },
    liveUrl: { type: String, trim: true, maxlength: 500, validate: httpUrl },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    year: { type: Number, min: 2000, max: 2100 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

schema.index({ status: 1, featured: -1, order: 1 });
schema.index({ category: 1 });

export type ProjectDoc = InferSchemaType<typeof schema>;
export const Project = models.Project || model("Project", schema);
