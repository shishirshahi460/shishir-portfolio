import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import heroPhoto from "@/assets/shishir.jpg";
import { Chip, PageHeader, Section, SectionHeading } from "@/components/ui/section";
import { EducationList } from "@/components/website/education-list";
import { getEducation, getProfile } from "@/services/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Shishir Shahi: full-stack software engineer and digital marketer based in Kathmandu, Nepal.",
  alternates: { canonical: "/about" },
};

export const revalidate = 300;

const hub = [
  { name: "Skills", href: "/skills", text: "Technologies and tools I work with" },
  { name: "Experience", href: "/experience", text: "Where I have worked" },
  { name: "Education", href: "/education", text: "Academic background" },
  { name: "Certifications", href: "/certifications", text: "Courses and credentials" },
];

export default async function AboutPage() {
  const [profile, education] = await Promise.all([getProfile(), getEducation()]);

  return (
    <>
      <PageHeader eyebrow="About" title={profile.headline} />

      <Section>
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <div className="space-y-5 text-lg leading-relaxed">
            {profile.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {profile.interests.length > 0 && (
              <div>
                <h2 className="mb-3 text-lg font-semibold">Interests</h2>
                <ul className="flex flex-wrap gap-2">
                  {profile.interests.map((interest) => (
                    <li key={interest}>
                      <Chip>{interest}</Chip>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <Image
            src={profile.avatar?.url ?? heroPhoto}
            alt={profile.fullName}
            width={900}
            height={1125}
            sizes="(min-width: 1024px) 22rem, 100vw"
            className="mx-auto aspect-[4/5] w-full max-w-sm rounded-2xl border border-border object-cover object-top"
          />
        </div>
      </Section>

      <Section tone="card">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {hub.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl border border-border bg-background p-6 transition-colors hover:border-primary"
            >
              <h3 className="font-semibold">{item.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
            </Link>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Background" title="Education" />
        <EducationList items={education} />
      </Section>
    </>
  );
}