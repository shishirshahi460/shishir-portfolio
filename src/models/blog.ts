import { Schema, model, models, type InferSchemaType } from "mongoose";
import { slugField, imageSchema } from "./_shared";

const schema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { ...slugField, unique: true },
    excerpt: { type: String, trim: true, maxlength: 400 },
    // Rich-text editor ko JSON (Phase 7 ma Tiptap)
    content: { type: Schema.Types.Mixed },
    // Search ra reading time ko lagi plain text
    contentText: { type: String, default: "" },
    coverImage: imageSchema,
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    tags: [{ type: Schema.Types.ObjectId, ref: "Tag" }],
    author: { type: Schema.Types.ObjectId, ref: "Admin" },
    status: {
      type: String,
      enum: ["draft", "published", "scheduled"],
      default: "draft",
      index: true,
    },
    publishedAt: { type: Date },
    scheduledFor: { type: Date },
    featured: { type: Boolean, default: false },
    // Purano slug haru (slug badalda purano URL redirect garna)
    slugHistory: [{ type: String, trim: true, lowercase: true, maxlength: 120 }],
    readingTime: { type: Number, default: 1, min: 1 },
    seo: {
      title: { type: String, trim: true, maxlength: 70 },
      description: { type: String, trim: true, maxlength: 170 },
      ogImage: { type: String, trim: true, maxlength: 500 },
    },
    // Sanity bata migrate garda purano ID ra slug yaha rakhne
    legacy: {
      sanityId: { type: String, trim: true },
      sanitySlug: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

schema.index({ status: 1, publishedAt: -1 });
schema.index({ featured: 1, publishedAt: -1 });
schema.index({ category: 1, publishedAt: -1 });
schema.index({ tags: 1 });
schema.index({ "legacy.sanityId": 1 }, { sparse: true });
schema.index({ title: "text", excerpt: "text", contentText: "text" });

schema.pre("validate", function () {
  if (this.status === "published" && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  if (this.status === "scheduled" && !this.scheduledFor) {
    this.invalidate("scheduledFor", "Scheduled post ko lagi date chahincha");
  }
  if (this.contentText) {
    const words = this.contentText.trim().split(/\s+/).length;
    this.readingTime = Math.max(1, Math.ceil(words / 200));
  }
});

export type BlogDoc = InferSchemaType<typeof schema>;
export const Blog = models.Blog || model("Blog", schema);
