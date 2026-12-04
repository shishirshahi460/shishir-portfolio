import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SocialLinks({
  links,
  className,
}: {
  links?: { label: string; url: string }[];
  className?: string;
}) {
  const items = links?.length
    ? links
    : siteConfig.socials.map((s) => ({ label: s.name, url: s.href }));

  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item) => (
        <li key={item.label}>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-body transition-colors hover:border-primary hover:text-primary"
          >
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );
}