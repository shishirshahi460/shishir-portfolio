import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader, Section } from "@/components/ui/section";
import { getServices } from "@/services/content";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Full-stack web development, MERN stack, frontend, backend and API development, website design and UI/UX improvements.",
  alternates: { canonical: "/services" },
};

export const revalidate = 300;

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="What I can build for you"
        description="Professional development and design services for businesses, teams and individuals."
      />
      <Section>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article key={service.slug} className="flex flex-col rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-semibold">{service.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.summary}</p>
              {service.features.length > 0 && (
                <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
                  {service.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
        <div className="mt-12 text-center">
          <ButtonLink href="/hireme">Start a project</ButtonLink>
        </div>
      </Section>
    </>
  );
}