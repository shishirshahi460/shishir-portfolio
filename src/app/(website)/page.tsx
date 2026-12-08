import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Container, Section, SectionHeading } from "@/components/ui/section";
import { BlogCard } from "@/components/website/blog-card";
import { ProfilePhoto } from "@/components/website/profile-photo";
import { ProjectCard } from "@/components/website/project-card";
import { getFeaturedProjects, getPosts, getProfile } from "@/services/content";

export const revalidate = 300;

const paths = [
  {
    label: "Software Engineer",
    text: "I design and build web and mobile products with clean code, solid performance and a clear user experience.",
    href: "/projects",
    cta: "Selected work",
  },
  {
    label: "Fashion Model",
    text: "I work as a fashion model, exploring style, expression and visual storytelling in front of the camera.",
    href: "/gallery",
    cta: "Modeling portfolio",
  },
];

export default async function HomePage() {
  const [profile, projects, blog] = await Promise.all([
    getProfile(),
    getFeaturedProjects(3),
    getPosts({ limit: 3 }),
  ]);

  const [first, ...rest] = profile.fullName.split(" ");

  return (
    <>
      {/* Hero */}
      <section>
        <Container className="grid items-center gap-12 py-14 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1fr_auto] lg:gap-24 lg:py-20">
          <Reveal className="flex justify-center lg:order-2">
            <ProfilePhoto src={profile.avatar?.url} alt={profile.fullName} priority />
          </Reveal>

          <Reveal className="text-center lg:order-1 lg:text-left">
            <h1 className="leading-none">
              <span className="block text-[clamp(2.25rem,5.5vw,5rem)] font-light uppercase tracking-wide">
                {first}
              </span>
              <span className="block text-[clamp(3rem,8.5vw,7.5rem)] font-semibold uppercase tracking-tight">
                {rest.join(" ")}
              </span>
            </h1>

            <p className="mt-6 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground sm:text-sm">
              {profile.title}
            </p>

            <p className="mx-auto mt-8 max-w-xl text-base leading-relaxed md:text-lg lg:mx-0">
              {profile.shortBio}
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <ButtonLink href="/projects">View projects</ButtonLink>
              <ButtonLink href="/hireme" variant="outline">
                Work with me
              </ButtonLink>
              <a
                href="/cv"
                className="px-3 py-2 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                Download CV
              </a>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Two paths */}
      <Section tone="card">
        <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2">
          {paths.map((item, index) => (
            <Reveal key={item.label} delay={index * 0.1} className="bg-background p-8 lg:p-14">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
                0{index + 1}
              </p>
              <h2 className="mt-5 text-2xl font-semibold tracking-tight lg:text-3xl">{item.label}</h2>
              <p className="mt-4 max-w-md leading-relaxed">{item.text}</p>
              <Link
                href={item.href}
                className="mt-8 inline-flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
              >
                {item.cta} <ArrowRight size={16} />
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Selected work (featured project bhaye matra) */}
      {projects.length > 0 && (
        <Section>
          <SectionHeading
            eyebrow="Work"
            title="Selected work"
            action={
              <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
                All projects <ArrowRight size={16} />
              </Link>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project._id} project={project} />
            ))}
          </div>
        </Section>
      )}

      {/* Journal */}
      {blog.posts.length > 0 && (
        <Section className={projects.length > 0 ? "border-t border-border" : undefined}>
          <SectionHeading
            eyebrow="Journal"
            title="Recent writing"
            action={
              <Link href="/blogs" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
                All posts <ArrowRight size={16} />
              </Link>
            }
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {blog.posts.map((post) => (
              <BlogCard key={post._id} post={post} />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}