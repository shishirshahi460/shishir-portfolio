"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail } from "lucide-react";
import { isActivePath, type NavItem } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Brand } from "./brand";
import { ThemeToggle } from "./theme-toggle";

export function Navbar({
  nav,
  name,
  logoUrl,
}: {
  nav: NavItem[];
  name: string;
  logoUrl?: string;
}) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[90rem] items-center justify-between px-5 sm:px-8 lg:h-20 lg:px-12">
        <Brand name={name} logoUrl={logoUrl} />

        {/* Menu ra icon eutai group ma, dahine tira */}
        <div className="flex items-center gap-6 xl:gap-10">
          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex xl:gap-9">
            {nav.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={`${item.href}-${item.name}`}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "text-sm font-medium tracking-wide transition-colors",
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/hireme"
              aria-label="Work with me"
              title="Work with me"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-foreground"
            >
              <Mail size={18} />
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}