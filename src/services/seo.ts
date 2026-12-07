import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import type { Model } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Blog, Certification, Experience } from "@/models";

type AnyModel = Model<Record<string, unknown>>;

export type SitemapData = {
  posts: { slug: string; updatedAt: string }[];
  hasExperience: boolean;
  hasCertifications: boolean;
  hasGallery: boolean;
};

export async function getSitemapData(): Promise<SitemapData> {
  const data: SitemapData = {
    posts: [],
    hasExperience: false,
    hasCertifications: false,
    hasGallery: false,
  };

  try {
    await connectDB();
    const [posts, experience, certifications] = await Promise.all([
      (Blog as unknown as AnyModel)
        .find({
          $or: [
            { status: "published" },
            { status: "scheduled", scheduledFor: { $lte: new Date() } },
          ],
        })
        .select("slug updatedAt")
        .lean(),
      (Experience as unknown as AnyModel).countDocuments({ visible: true }),
      (Certification as unknown as AnyModel).countDocuments({ visible: true }),
    ]);
    data.posts = JSON.parse(JSON.stringify(posts)) as SitemapData["posts"];
    data.hasExperience = experience > 0;
    data.hasCertifications = certifications > 0;
  } catch (error) {
    console.error("[sitemap]", error instanceof Error ? error.message : error);
  }

  try {
    const files = await fs.readdir(path.join(process.cwd(), "public", "gallery"));
    data.hasGallery = files.some((f) => /\.(jpe?g|png|webp|avif)$/i.test(f));
  } catch {
    data.hasGallery = false;
  }

  return data;
}