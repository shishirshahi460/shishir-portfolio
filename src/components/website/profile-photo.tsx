import Image from "next/image";
import heroPhoto from "@/assets/shishir.jpg";
import { cn } from "@/lib/utils";

/** Home ra About dubai ma eutai gol (circle) photo */
export function ProfilePhoto({
  src,
  alt,
  priority = false,
  className,
}: {
  src?: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={src ?? heroPhoto}
      alt={alt}
      width={800}
      height={800}
      priority={priority}
      sizes="(min-width: 1280px) 24rem, (min-width: 1024px) 20rem, (min-width: 640px) 16rem, 14rem"
      className={cn(
        "aspect-square h-56 w-56 shrink-0 rounded-full border-4 border-border object-cover object-[50%_20%] ring-1 ring-border ring-offset-8 ring-offset-background sm:h-64 sm:w-64 lg:h-80 lg:w-80 xl:h-96 xl:w-96",
        className
      )}
    />
  );
}