import Link from "next/link";
import { siteConfig } from "@/lib/site";

export function Brand({
  name = siteConfig.name,
  logoUrl,
}: {
  name?: string;
  logoUrl?: string;
}) {
  const [first, ...rest] = name.split(" ");

  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 font-heading text-sm uppercase tracking-[0.2em] text-foreground"
    >
      {logoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt="" className="h-7 w-auto" />
      )}
      <span>
        <span className="font-light">{first}</span>
        {rest.length > 0 && <span className="font-bold"> {rest.join(" ")}</span>}
      </span>
    </Link>
  );
}