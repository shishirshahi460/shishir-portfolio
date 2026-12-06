import { z } from "zod";
import { SLUG_REGEX } from "@/lib/slug";

const text = (max: number) => z.string().trim().max(max);
const isoOrEmpty = z
  .string()
  .trim()
  .refine((v) => v === "" || !Number.isNaN(Date.parse(v)), "Invalid date");
const cloudinaryUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/res\.cloudinary\.com\//i.test(v), "Use an uploaded image");

export const postSchema = z.object({
  id: text(40),
  title: z.string().trim().min(3, "Title is too short").max(160, "Title is too long"),
  slug: text(120).refine((v) => v === "" || SLUG_REGEX.test(v), "Use lowercase letters, numbers and dashes"),
  excerpt: text(400),
  content: z.string().min(2, "Write some content").max(2_000_000, "Content is too large"),
  categoryId: text(40),
  tags: text(500),
  coverUrl: cloudinaryUrl,
  coverPublicId: text(300),
  coverAlt: text(200),
  status: z.enum(["draft", "published", "scheduled"]),
  publishedAt: isoOrEmpty,
  scheduledFor: isoOrEmpty,
  seoTitle: text(70),
  seoDescription: text(170),
  seoOgImage: cloudinaryUrl,
});

export type PostInput = z.infer<typeof postSchema>;