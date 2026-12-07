import { Analytics } from "@vercel/analytics/next";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { JsonLd } from "@/components/website/json-ld";
import { siteConfig } from "@/lib/site";
import { getProfile } from "@/services/content";
import { getSiteSettings } from "@/services/settings";

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, profile] = await Promise.all([getSiteSettings(), getProfile()]);
  const socials = settings.socials.length ? settings.socials : profile.socials;

  const sameAs = (socials.length ? socials.map((s) => s.url) : siteConfig.socials.map((s) => s.href)).filter(
    (url) => /^https?:\/\//i.test(url)
  );

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        url: siteConfig.url,
        name: settings.siteTitle,
        description: settings.description,
        inLanguage: "en",
        publisher: { "@id": `${siteConfig.url}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${siteConfig.url}/#person`,
        name: profile.fullName,
        url: siteConfig.url,
        image: profile.avatar?.url ?? `${siteConfig.url}/og-image.jpg`,
        jobTitle: profile.title,
        description: profile.shortBio,
        address: {
          "@type": "PostalAddress",
          addressLocality: profile.location.split(",")[0]?.trim(),
          addressCountry: /nepal/i.test(profile.location) ? "NP" : undefined,
        },
        sameAs,
      },
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Navbar nav={settings.navigation} name={settings.siteTitle} logoUrl={settings.logoUrl} />
      <main id="main" className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        {children}
      </main>
      <Footer
        nav={settings.navigation}
        name={settings.siteTitle}
        logoUrl={settings.logoUrl}
        tagline={`${profile.title || siteConfig.title} from ${profile.location}.`}
        text={settings.footerText}
        links={settings.footerLinks}
        socials={socials}
        email={profile.email}
      />
      <BottomNav socials={socials} />
      <Analytics />
    </>
  );
}