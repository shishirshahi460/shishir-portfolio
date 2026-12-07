"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActivePath, type NavItem } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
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
      <div className="mx-auto flex h-14 w-full max-w-[90rem] items-center justify-between px-5 lg:h-16 lg:px-6">
        <Brand name={name} logoUrl={logoUrl} />

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
              className={cn(
                "text-sm font-medium tracking-wide transition-colors",
                isActivePath(pathname, item.href)
                  ? "text-primary"
                  : "text-body hover:text-foreground"
              )}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/hireme"
            className={cn(buttonClass("outline"), "hidden px-5 py-1.5 lg:inline-flex")}
          >
            Hire me
          </Link>
        </div>
      </div>
    </header>
  );
}