import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, Section } from "@/components/ui/section";
import { formatMonthYear } from "@/lib/utils";
import { getCertifications } from "@/services/content";

export const metadata: Metadata = {
  title: "Certifications",
  description: "Certifications and credentials of Shishir Shahi.",
  alternates: { canonical: "/certifications" },
};

export const revalidate = 300;

export default async function CertificationsPage() {
  const items = await getCertifications();

  return (
    <>
      <PageHeader
        eyebrow="Certifications"
        title="Certifications & credentials"
        description="Courses and credentials that back up the work."
      />
      <Section>
        {items.length === 0 ? (
          <EmptyState
            title="Certifications are coming soon"
            description="This section is being updated."
            action={<ButtonLink href="/about">About me</ButtonLink>}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((c) => (
              <div key={c._id} className="rounded-xl border border-border bg-card p-6">
                <h2 className="text-lg font-semibold">{c.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{c.issuer}</p>
                {c.issueDate && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Issued {formatMonthYear(c.issueDate)}
                  </p>
                )}
                {c.credentialUrl && (
                  <a
                    href={c.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
                  >
                    View credential
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}