"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Sparkles,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import { logout } from "@/actions/auth";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/lib/utils";

const nav = [
  { name: "Dashboard", href: "/admin", Icon: LayoutDashboard, ready: true },
  { name: "Blog", href: "/admin/blog", Icon: FileText, ready: false },
  { name: "Projects", href: "/admin/projects", Icon: FolderKanban, ready: false },
  { name: "Messages", href: "/admin/messages", Icon: Mail, ready: false },
  { name: "Profile", href: "/admin/profile", Icon: UserRound, ready: false },
  { name: "Skills", href: "/admin/skills", Icon: Sparkles, ready: false },
  { name: "Experience & Education", href: "/admin/career", Icon: Briefcase, ready: false },
  { name: "Services", href: "/admin/services", Icon: Wrench, ready: false },
  { name: "Settings", href: "/admin/settings", Icon: Settings, ready: false },
];

function SidebarContent({
  admin,
  unread,
  onNavigate,
}: {
  admin: { name: string; email: string };
  unread: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-5 py-4">
        <Brand />
        <p className="mt-1 text-xs text-muted-foreground">Admin</p>
      </div>

      <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto p-3">
        {nav.map(({ name, href, Icon, ready }) => {
          const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          const base = "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium";

          if (!ready) {
            return (
              <span
                key={href}
                aria-disabled="true"
                className={cn(base, "cursor-not-allowed text-muted-foreground opacity-60")}
              >
                <Icon size={18} />
                <span className="flex-1">{name}</span>
                <span className="rounded-full border border-border px-2 py-0.5 text-[0.65rem]">
                  Soon
                </span>
              </span>
            );
          }

          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                base,
                "transition-colors",
                active ? "bg-primary/10 text-primary" : "text-body hover:bg-muted"
              )}
            >
              <Icon size={18} />
              <span className="flex-1">{name}</span>
              {name === "Messages" && unread > 0 && (
                <span className="rounded-full bg-primary px-2 py-0.5 text-[0.65rem] text-primary-foreground">
                  {unread}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-border p-4">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-body hover:text-primary"
        >
          <ExternalLink size={16} /> View site
        </a>
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{admin.name}</p>
            <p className="truncate text-xs text-muted-foreground">{admin.email}</p>
          </div>
          <ThemeToggle />
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-destructive hover:text-destructive"
          >
            <LogOut size={16} /> Sign out
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminShell({
  admin,
  unread,
  children,
}: {
  admin: { name: string; email: string };
  unread: number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[17rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="hidden border-r border-border bg-card lg:sticky lg:top-0 lg:block lg:h-svh">
        <SidebarContent admin={admin} unread={unread} />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="rounded-md p-2 text-foreground hover:bg-muted"
        >
          <Menu size={22} />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/70" />
          <div
            className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-border bg-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-3 rounded-md p-2 text-muted-foreground hover:bg-muted"
            >
              <X size={18} />
            </button>
            <SidebarContent admin={admin} unread={unread} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <main className="min-w-0 px-5 py-8 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}