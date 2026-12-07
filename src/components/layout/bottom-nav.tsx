"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Briefcase, House, LayoutGrid, User } from "lucide-react";
import { isActivePath, moreNav } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { SocialLinks } from "./social-links";
import { ThemeToggle } from "./theme-toggle";

const tabs = [
  { name: "Home", href: "/", Icon: House },
  { name: "About", href: "/about", Icon: User },
  { name: "Projects", href: "/projects", Icon: Briefcase },
  { name: "Blogs", href: "/blogs", Icon: BookOpen },
];

const tabClass =
  "relative flex flex-1 flex-col items-center justify-center gap-1 text-[0.68rem] font-medium transition-colors";

export function BottomNav({ socials }: { socials?: { label: string; url: string }[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const moreActive = moreNav.some((item) => isActivePath(pathname, item.href));

  return (
    <>
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <div className="flex h-16">
          {tabs.map(({ name, href, Icon }) => {
            const active = isActivePath(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(tabClass, active ? "text-primary" : "text-muted-foreground")}
              >
                {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" />}
                <Icon size={22} strokeWidth={active ? 2.4 : 1.8} />
                {name}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={cn(tabClass, moreActive || open ? "text-primary" : "text-muted-foreground")}
          >
            {(moreActive || open) && (
              <span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" />
            )}
            <LayoutGrid size={22} strokeWidth={moreActive || open ? 2.4 : 1.8} />
            More
          </button>
        </div>
      </nav>

      {open && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 lg:hidden"
          onClick={() => setOpen(false)}
        >
          <div
            className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-border bg-card px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-border" />
            <div className="grid grid-cols-3 gap-3">
              {moreNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-border bg-background py-4 text-center text-xs font-medium text-body"
                >
                  {item.name}
                </Link>
              ))}
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-border bg-background py-4 text-center text-xs font-medium text-body"
              >
                Contact
              </Link>
            </div>
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
              <SocialLinks links={socials} className="flex-1" />
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
    </>
  );
}