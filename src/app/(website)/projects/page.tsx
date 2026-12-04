import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, Section } from "@/components/ui/section";
import { ProjectCard } from "@/components/website/project-card";
import { cn } from "@/lib/utils";
import { getCategories, getProjects } from "@/services/content";

export const metadata: Metadata = {
  title: "Projects",
  description: "Web and mobile projects built by Shishir Shahi.",
  alternates: { canonical: "/projects" },
};

const chip = (active: boolean) =>
  cn(
    "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border text-body hover:border-primary hover:text-primary"
  );

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [projects, categories] = await Promise.all([
    getProjects(category),
    getCategories("project"),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Projects"
        title="Selected work"
        description="Web and mobile applications, with the technologies behind them."
      />
      <Section>
        {categories.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2">
            <Link href="/projects" className={chip(!category)}>
              All
            </Link>
            {categories.map((c) => (
              <Link key={c._id} href={`/projects?category=${c.slug}`} className={chip(category === c.slug)}>
                {c.name}
              </Link>
            ))}
          </div>
        )}

        {projects.length === 0 ? (
          <EmptyState
            title="No projects to show yet"
            description="Projects will appear here once they are published."
            action={<ButtonLink href="/contact">Get in touch</ButtonLink>}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project._id} project={project} />
            ))}
          </div>
        )}
      </Section>
    </>
  );
}