import type { Metadata } from "next";
import { PageHeader, Section, Chip } from "@/components/ui/section";
import { ContactForm } from "@/components/website/contact-form";
import { getProfile, getServices } from "@/services/content";

export const metadata: Metadata = {
  title: "Hire Me",
  description:
    "Hire Shishir Shahi for full-stack web development, frontend, backend and design projects.",
  alternates: { canonical: "/hireme" },
};

export const revalidate = 300;

export default async function HireMePage() {
  const [profile, services] = await Promise.all([getProfile(), getServices()]);

  return (
    <>
      <PageHeader
        eyebrow="Hire me"
        title="Let's build your project"
        description={profile.availability}
      />
      <Section>
        <div className="grid items-start gap-10 lg:grid-cols-5 lg:gap-14">
          <div className="rounded-xl border border-border bg-card p-6 md:p-8 lg:col-span-3">
            <h2 className="text-2xl font-bold">Project inquiry</h2>
            <p className="mb-6 mt-2 text-sm text-muted-foreground">
              Tell me what you need, your timeline and any useful links.
            </p>
            <ContactForm source="hire-me" defaultSubject="Project inquiry" />
          </div>

          <aside className="lg:col-span-2">
            <h2 className="text-lg font-semibold">What I can help with</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {services.map((service) => (
                <li key={service.slug}>
                  <Chip>{service.title}</Chip>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-muted-foreground">
              Prefer email? Write to{" "}
              <a href={`mailto:${profile.email}`} className="font-medium text-primary hover:underline">
                {profile.email}
              </a>
              .
            </p>
          </aside>
        </div>
      </Section>
    </>
  );
}