import type { Metadata } from "next";
import { SocialLinks } from "@/components/layout/social-links";
import { PageHeader, Section } from "@/components/ui/section";
import { ContactForm } from "@/components/website/contact-form";
import { getProfile } from "@/services/content";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Shishir Shahi for web development, digital marketing or collaboration.",
  alternates: { canonical: "/contact" },
};

export const revalidate = 300;

export default async function ContactPage() {
  const profile = await getProfile();

  const info = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    { label: "Location", value: profile.location },
    ...(profile.phone ? [{ label: "Phone", value: profile.phone, href: `tel:${profile.phone}` }] : []),
  ];

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Get in touch"
        description="For project inquiries, collaborations or questions, send me a message and I will reply as soon as I can."
      />
      <Section>
        <div className="grid items-start gap-10 lg:grid-cols-5 lg:gap-14">
          <div className="rounded-xl border border-border bg-card p-6 md:p-8 lg:col-span-3">
            <h2 className="text-2xl font-bold">Send a message</h2>
            <p className="mb-6 mt-2 text-sm text-muted-foreground">
              All fields are required.
            </p>
            <ContactForm />
          </div>

          <aside className="space-y-8 lg:col-span-2">
            <dl className="space-y-5">
              {info.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-base font-medium text-foreground">
                    {item.href ? (
                      <a href={item.href} className="hover:text-primary">
                        {item.value}
                      </a>
                    ) : (
                      item.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Find me online
              </p>
              <SocialLinks links={profile.socials} />
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}