import Image from "next/image";
import { Chip } from "@/components/ui/section";
import type { PublicProject } from "@/types/content";

export function ProjectCard({ project }: { project: PublicProject }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary">
      {project.coverImage?.url && (
        <div className="relative aspect-video">
          <Image
            src={project.coverImage.url}
            alt={project.coverImage.alt || project.title}
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-cover"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        {project.category && (
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            {project.category.name}
          </p>
        )}
        <h3 className="mt-2 text-lg font-semibold">{project.title}</h3>
        {project.summary && (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.summary}</p>
        )}
        {project.technologies.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <li key={tech}>
                <Chip>{tech}</Chip>
              </li>
            ))}
          </ul>
        )}
        {(project.githubUrl || project.liveUrl) && (
          <div className="mt-5 flex gap-5 text-sm font-medium">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Source code
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Live demo
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}