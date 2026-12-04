import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import heroPhoto from "@/assets/shishir.jpg";
import { SocialLinks } from "@/components/layout/social-links";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Chip, Container, Section, SectionHeading } from "@/components/ui/section";
import { BlogCard } from "@/components/website/blog-card";
import { ProjectCard } from "@/components/website/project-card";
import { skillCategoryLabels, skillCategoryOrder } from "@/data/defaults";
import {
  getFeaturedProjects,
  getPosts,
  getProfile,
  getSkills,
} from "@/services/content";

export const revalidate = 300;

export default async function HomePage() {
  const [profile, skills, projects, blog] = await Promise.all([
    getProfile(),
    getSkills(),
    getFeaturedProjects(3),
    getPosts({ limit: 3 }),
  ]);

  const [first, ...rest] = profile.fullName.split(" ");
  const grouped = skillCategoryOrder
    .map((category) => ({
      category,
      items: skills.filter((skill) => skill.category === category),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      {/* Hero */}
      <section className="border-b border-border">
        <Container className="grid items-center gap-10 py-12 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-2 lg:gap-16 lg:py-20">
          <Reveal className="flex justify-center lg:order-2">
            <Image
              src={profile.avatar?.url ?? heroPhoto}
              alt={profile.fullName}
              width={900}
              height={1125}
              priority
              sizes="(min-width: 1024px) 40vw, 14rem"
              className="h-56 w-56 rounded-full border-4 border-border object-cover object-[50%_20%] sm:h-64 sm:w-64 lg:aspect-[4/5] lg:h-auto lg:w-full lg:max-w-md lg:rounded-2xl"
            />
          </Reveal>

          <div className="text-center lg:order-1 lg:text-left">
            <Reveal>
              <h1 className="leading-none">
                <span className="block text-[clamp(2.25rem,6vw,5rem)] font-light uppercase tracking-wide">
                  {first}
                </span>
                <span className="block text-[clamp(3rem,9vw,7rem)] font-extrabold uppercase tracking-tight">
                  {rest.join(" ")}
                </span>
              </h1>
              <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-body sm:text-sm sm:tracking-[0.3em]">
                {profile.title}
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed md:text-lg lg:mx-0">
                {profile.shortBio}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
                <ButtonLink href="/hireme">Hire me</ButtonLink>
                <ButtonLink href="/projects" variant="outline">
                  View projects
                </ButtonLink>
                <a href="/cv" className={buttonClass("outline")}>
                  Download CV
                </a>
              </div>
              <SocialLinks links={profile.socials} className="mt-8 justify-center lg:justify-start" />
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Featured projects */}
      {projects.length > 0 && (
        <Section>
          <SectionHeading
            eyebrow="Work"
            title="Featured projects"
            action={
              <Link href="/projects" className="inline-flex items-center gap-2 text-sm font-medium text-body hover:text-primary">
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

      {/* Skills */}
      <Section tone="card">
        <SectionHeading
          eyebrow="What I do"
          title="Skills overview"
          action={
            <Link href="/skills" className="inline-flex items-center gap-2 text-sm font-medium text-body hover:text-primary">
              All skills <ArrowRight size={16} />
            </Link>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {grouped.map(({ category, items }) => (
            <div key={category} className="rounded-xl border border-border bg-background p-6">
              <h3 className="text-base font-semibold">{skillCategoryLabels[category]}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {items.map((skill) => (
                  <li key={skill.name}>
                    <Chip>{skill.name}</Chip>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {/* Recent posts */}
      {blog.posts.length > 0 && (
        <Section>
          <SectionHeading
            eyebrow="From the blog"
            title="Recent posts"
            action={
              <Link href="/blogs" className="inline-flex items-center gap-2 text-sm font-medium text-body hover:text-primary">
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

      {/* CTA */}
      <Section tone="card">
        <div className="text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Let&apos;s work together</h2>
          <p className="mx-auto mt-4 max-w-lg text-muted-foreground">{profile.availability}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/hireme">Hire me</ButtonLink>
            <ButtonLink href="/contact" variant="outline">
              Contact
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}