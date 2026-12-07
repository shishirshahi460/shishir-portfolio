import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { Toaster } from "@/components/layout/toaster";
import { siteConfig } from "@/lib/site";
import { getProfile } from "@/services/content";
import { getSiteSettings } from "@/services/settings";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const [settings, profile] = await Promise.all([getSiteSettings(), getProfile()]);
  const title = profile.title ? `${settings.siteTitle} | ${profile.title}` : settings.siteTitle;
  const ogImage = settings.ogImageUrl ?? "/og-image.jpg";

  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: title, template: settings.titleTemplate },
    description: settings.description,
    keywords: settings.keywords.length ? settings.keywords : undefined,
    applicationName: settings.siteTitle,
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    alternates: { canonical: "/" },
    manifest: "/manifest.webmanifest",
    icons: {
      apple: "/apple-touch-icon.png",
      ...(settings.faviconUrl ? { icon: settings.faviconUrl } : {}),
    },
    appleWebApp: { capable: true, title: "Shishir", statusBarStyle: "black-translucent" },
    openGraph: {
      type: "website",
      siteName: settings.siteTitle,
      title,
      description: settings.description,
      url: siteConfig.url,
      images: [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: settings.description,
      images: [ogImage],
    },
    verification: settings.googleVerification ? { google: settings.googleVerification } : undefined,
    robots: settings.noindex ? { index: false, follow: false } : undefined,
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0e13" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSiteSettings();
  const accent = settings.accentColor;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${montserrat.variable}`}
    >
      <head>
        {accent && (
          <style>{`html:root,html.dark{--primary:${accent};--ring:${accent}}`}</style>
        )}
      </head>
      <body>
        <ThemeProvider defaultTheme={settings.defaultTheme}>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}