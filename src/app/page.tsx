import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-[90rem] flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
        Phase 2 setup
      </p>
      <h1 className="text-4xl font-extrabold uppercase tracking-tight text-foreground md:text-6xl">
        <span className="font-light">Shishir</span> Shahi
      </h1>
      <p className="max-w-xl text-body">{siteConfig.title}</p>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <Link
          href="/api/health"
          className="rounded-full border border-border px-5 py-2 text-sm text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          Health check
        </Link>
      </div>
    </main>
  );
}