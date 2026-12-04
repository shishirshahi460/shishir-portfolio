import Link from "next/link";
import { moreNav, primaryNav } from "@/lib/nav";
import { siteConfig } from "@/lib/site";
import { Brand } from "./brand";
import { SocialLinks } from "./social-links";

export function Footer() {
  const links = [...primaryNav, ...moreNav];

  return (
    <footer className="hidden border-t border-border lg:block">
      <div className="mx-auto w-full max-w-[90rem] px-6 py-14">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <Brand />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {siteConfig.title} from {siteConfig.location}.
            </p>
            <SocialLinks className="mt-6" />
          </div>

          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
              Explore
            </h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {links.map((item) => (
                <li key={item.href}>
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
              href={`mailto:${siteConfig.email}`}
              className="text-sm text-body transition-colors hover:text-primary"
            >
              {siteConfig.email}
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