import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { Container, Section } from "@/components/ui/section";
import { ProfilePhoto } from "@/components/website/profile-photo";
import { formatYear } from "@/lib/utils";
import { getExperience, getProfile, getSkills } from "@/services/content";
import type { PublicSkill } from "@/types/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Shishir Shahi: a software engineer and fashion model based in Kathmandu, Nepal.",
  alternates: { canonical: "/about" },
};

export const revalidate = 300;

// About ma dekhine thorai mukhya skill (yo list badalna milchha)
const FEATURED_SKILLS = ["React", "Next.js", "TypeScript", "Node.js", "MongoDB", "Tailwind CSS"];

function pickSkills(skills: PublicSkill[]) {
  const names = skills.map((s) => s.name);
  const matched = FEATURED_SKILLS.filter((p) => names.some((n) => n.toLowerCase() === p.toLowerCase()));
  return (matched.length >= 3 ? matched : names).slice(0, 6);
}

const disciplines = [
  {
    label: "Software Engineering",
    text: "I build web and mobile applications with a focus on clean code, performance and a clear user experience. I enjoy turning complex problems into simple, reliable products.",
  },
  {
    label: "Fashion Modeling",
    text: "Modeling is where I explore style, expression and visual storytelling. It shapes how I think about design, presentation and personal branding.",
  },
];

const label = "text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground";

export default async function AboutPage() {
  const [profile, skills, experience] = await Promise.all([
    getProfile(),
    getSkills(),
    getExperience(),
  ]);

  const featured = pickSkills(skills);
  const roles = experience.slice(0, 4);

  return (
    <>
      <section>
        <Container className="grid items-center gap-12 py-14 lg:grid-cols-[1fr_auto] lg:gap-24 lg:py-28">
          <Reveal className="flex justify-center lg:order-2">
            <ProfilePhoto src={profile.avatar?.url} alt={profile.fullName} priority />
          </Reveal>

          <Reveal className="text-center lg:order-1 lg:text-left">
            <p className={label}>About</p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight md:text-5xl lg:text-6xl">
              {profile.headline}
            </h1>
            <div className="mx-auto mt-8 max-w-2xl space-y-5 text-lg leading-relaxed lg:mx-0">
              {profile.about.slice(0, 3).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      <Section tone="card">
        <div className="grid gap-12 md:grid-cols-2 md:gap-20">
          {disciplines.map((item) => (
            <Reveal key={item.label}>
              <h2 className="text-xl font-semibold tracking-tight">{item.label}</h2>
              <p className="mt-4 max-w-md leading-relaxed">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-3 lg:gap-16">
          {roles.length > 0 && (
            <Reveal>
              <p className={label}>Experience</p>
              <ul className="mt-6 space-y-5">
                {roles.map((role) => (
                  <li key={role._id}>
                    <p className="font-medium text-foreground">{role.role}</p>
                    <p className="text-sm text-muted-foreground">
                      {role.company} · {formatYear(role.startDate)} – {role.current ? "Present" : formatYear(role.endDate)}
                    </p>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          <Reveal delay={0.05}>
            <p className={label}>Skills</p>
            <p className="mt-6 leading-loose text-foreground">{featured.join("  ·  ")}</p>
          </Reveal>

          {profile.interests.length > 0 && (
            <Reveal delay={0.1}>
              <p className={label}>Interests</p>
              <p className="mt-6 leading-loose text-foreground">{profile.interests.join("  ·  ")}</p>
            </Reveal>
          )}
        </div>

        <p className="mt-16 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-8 text-sm text-muted-foreground">
          <Link href="/skills" className="underline-offset-4 hover:text-foreground hover:underline">All skills</Link>
          <Link href="/education" className="underline-offset-4 hover:text-foreground hover:underline">Education</Link>
          <Link href="/certifications" className="underline-offset-4 hover:text-foreground hover:underline">Certifications</Link>
          <Link href="/contact" className="underline-offset-4 hover:text-foreground hover:underline">Get in touch</Link>
        </p>
      </Section>
    </>
  );
}