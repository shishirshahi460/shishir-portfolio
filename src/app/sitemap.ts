import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { getSitemapData } from "@/services/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { posts, hasExperience, hasCertifications, hasGallery } = await getSitemapData();
  const base = siteConfig.url;

  // Khali page (experience, certifications, gallery) sitemap ma halne chhaina
  const paths = [
    "",
    "/about",
    "/skills",
    "/education",
    "/projects",
    "/services",
    "/blogs",
    "/contact",
    "/hireme",
    ...(hasExperience ? ["/experience"] : []),
    ...(hasCertifications ? ["/certifications"] : []),
    ...(hasGallery ? ["/gallery"] : []),
  ];

  return [
    ...paths.map((path) => ({ url: `${base}${path}` })),
    ...posts.map((post) => ({
      url: `${base}/blogs/${post.slug}`,
      lastModified: new Date(post.updatedAt),
    })),
  ];
}