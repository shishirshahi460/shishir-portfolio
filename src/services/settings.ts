import "server-only";
import { cache } from "react";
import type { Model } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { primaryNav, type NavItem } from "@/lib/nav";
import { siteConfig } from "@/lib/site";
import { SiteSettings } from "@/models";

export type PublicSettings = {
  siteTitle: string;
  titleTemplate: string;
  description: string;
  keywords: string[];
  logoUrl?: string;
  faviconUrl?: string;
  ogImageUrl?: string;
  navigation: NavItem[];
  socials: { label: string; url: string }[];
  footerText: string;
  footerLinks: { label: string; url: string }[];
  defaultTheme: "dark" | "light" | "system";
  accentColor?: string;
  googleVerification: string;
  noindex: boolean;
};

const defaults: PublicSettings = {
  siteTitle: siteConfig.name,
  titleTemplate: `%s | ${siteConfig.name}`,
  description: siteConfig.description,
  keywords: [],
  navigation: primaryNav,
  socials: [],
  footerText: "",
  footerLinks: [],
  defaultTheme: "dark",
  googleVerification: siteConfig.googleVerification,
  noindex: false,
};

type Raw = {
  siteTitle?: string;
  titleTemplate?: string;
  description?: string;
  keywords?: string[];
  logo?: { url?: string };
  favicon?: { url?: string };
  ogImage?: { url?: string };
  navigation?: { label: string; href: string; visible?: boolean; order?: number }[];
  socials?: { label: string; url: string }[];
  footer?: { text?: string; links?: { label: string; url: string }[] };
  appearance?: { defaultTheme?: string; accentColor?: string };
  seo?: { googleVerification?: string; noindex?: boolean };
};

export const getSiteSettings = cache(async (): Promise<PublicSettings> => {
  try {
    await connectDB();
    const doc = await (SiteSettings as unknown as Model<Record<string, unknown>>)
      .findOne({ key: "main" })
      .lean();
    if (!doc) return defaults;
    const raw = JSON.parse(JSON.stringify(doc)) as Raw;

    const navigation = (raw.navigation ?? [])
      .filter((item) => item.visible !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((item) => ({ name: item.label, href: item.href }));

    const theme = raw.appearance?.defaultTheme;
    const accent = raw.appearance?.accentColor;

    return {
      siteTitle: raw.siteTitle || defaults.siteTitle,
      titleTemplate: raw.titleTemplate || defaults.titleTemplate,
      description: raw.description || defaults.description,
      keywords: raw.keywords ?? [],
      logoUrl: raw.logo?.url || undefined,
      faviconUrl: raw.favicon?.url || undefined,
      ogImageUrl: raw.ogImage?.url || undefined,
      navigation: navigation.length ? navigation : primaryNav,
      socials: raw.socials ?? [],
      footerText: raw.footer?.text ?? "",
      footerLinks: raw.footer?.links ?? [],
      defaultTheme: theme === "light" || theme === "system" ? theme : "dark",
      accentColor: accent && /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : undefined,
      googleVerification: raw.seo?.googleVerification || defaults.googleVerification,
      noindex: Boolean(raw.seo?.noindex),
    };
  } catch (error) {
    console.error("[settings]", error instanceof Error ? error.message : error);
    return defaults;
  }
});