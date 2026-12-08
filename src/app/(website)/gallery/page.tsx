import fs from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Image from "next/image";
import sharp from "sharp";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, Section } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Modeling",
  description: "Fashion modeling portfolio of Shishir Shahi: shoots, style and moments.",
  alternates: { canonical: "/gallery" },
};

export const dynamic = "force-static";

type Photo = { file: string; width: number; height: number };

// Pratyek photo ko asal ratio padhne (crop nagarna)
async function getPhotos(): Promise<Photo[]> {
  try {
    const dir = path.join(process.cwd(), "public", "gallery");
    const files = (await fs.readdir(dir)).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)).sort();
    return await Promise.all(
      files.map(async (file) => {
        try {
          const meta = await sharp(path.join(dir, file)).metadata();
          const swap = (meta.orientation ?? 1) >= 5;
          const width = (swap ? meta.height : meta.width) ?? 1200;
          const height = (swap ? meta.width : meta.height) ?? 1500;
          return { file, width, height };
        } catch {
          return { file, width: 1200, height: 1500 };
        }
      })
    );
  } catch {
    return [];
  }
}

export default async function ModelingPage() {
  const photos = await getPhotos();

  return (
    <>
      <PageHeader
        eyebrow="Modeling"
        title="Fashion & style"
        description="A selection of shoots and moments from my work as a fashion model."
      />
      <Section>
        {photos.length === 0 ? (
          <EmptyState title="Photos are coming soon" description="The modeling portfolio will appear here." />
        ) : (
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 lg:gap-6">
            {photos.map((photo) => (
              <div
                key={photo.file}
                className="mb-4 break-inside-avoid overflow-hidden rounded-lg border border-border bg-muted lg:mb-6"
              >
                <Image
                  src={`/gallery/${photo.file}`}
                  alt="Fashion modeling photo"
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="h-auto w-full"
                />
              </div>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}