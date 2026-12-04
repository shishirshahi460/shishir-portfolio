import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Chip, PageHeader, Section } from "@/components/ui/section";
import { formatMonthYear } from "@/lib/utils";
import { getExperience } from "@/services/content";

export const metadata: Metadata = {
  title: "Experience",
  description: "Professional experience of Shishir Shahi.",
  alternates: { canonical: "/experience" },
};

export const revalidate = 300;

export default async function ExperiencePage() {
  const items = await getExperience();

  return (
    <>
      <PageHeader
        eyebrow="Experience"
        title="Professional experience"
        description="Roles and responsibilities that shaped how I work."
      />
      <Section>
        {items.length === 0 ? (
          <EmptyState
            title="Experience details are coming soon"
            description="This section is being updated."
            action={<ButtonLink href="/contact">Get in touch</ButtonLink>}
          />
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {items.map((e) => (
              <li key={e._id} className="grid gap-2 py-8 md:grid-cols-[14rem_1fr] md:gap-10">
                <p className="text-sm text-muted-foreground">
                  {formatMonthYear(e.startDate)} –{" "}
                  {e.current ? "Present" : formatMonthYear(e.endDate)}
                </p>
                <div>
                  <h2 className="text-xl font-semibold">{e.role}</h2>
                  <p className="text-sm text-muted-foreground">
                    {e.company}
                    {e.location ? ` · ${e.location}` : ""}
                  </p>
                  {e.description && <p className="mt-3">{e.description}</p>}
                  {e.achievements.length > 0 && (
                    <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                      {e.achievements.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  )}
                  {e.technologies.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {e.technologies.map((t) => (
                        <li key={t}>
                          <Chip>{t}</Chip>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}