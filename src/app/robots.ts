import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { getSiteSettings } from "@/services/settings";

export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();

  // Settings ma "noindex" on bhaye sabai block
  if (settings.noindex) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }

  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}