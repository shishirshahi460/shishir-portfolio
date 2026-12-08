import Link from "next/link";
import { moreNav, type NavItem } from "@/lib/nav";
import { Brand } from "./brand";
import { SocialLinks } from "./social-links";

export function Footer({
  nav,
  name,
  logoUrl,
  tagline,
  text,
  links,
  socials,
  email,
}: {
  nav: NavItem[];
  name: string;
  logoUrl?: string;
  tagline: string;
  text: string;
  links: { label: string; url: string }[];
  socials: { label: string; url: string }[];
  email: string;
}) {
  const explore = [
    ...nav,
    ...moreNav.filter((item) => !nav.some((n) => n.href === item.href)),
    ...links.map((l) => ({ name: l.label, href: l.url })),
  ];

  return (
    <footer className="hidden border-t border-border lg:block">
      <div className="mx-auto w-full max-w-[90rem] px-5 py-14 sm:px-8 lg:px-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <Brand name={name} logoUrl={logoUrl} />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {text || tagline}
            </p>
            <SocialLinks links={socials} className="mt-6" />
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
              Explore
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {explore.map((item) => (
                <li key={`${item.href}-${item.name}`}>
                  <Link href={item.href} className="text-body transition-colors hover:text-primary">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
              Get in touch
            </h3>
            <a
              href={`mailto:${email}`}
              className="text-sm text-body transition-colors hover:text-primary"
            >
              {email}
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Have a project or idea in mind? Let&apos;s talk.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}