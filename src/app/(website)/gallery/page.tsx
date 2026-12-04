import fs from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Image from "next/image";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, Section } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos and moments from Shishir Shahi.",
  alternates: { canonical: "/gallery" },
};

export const dynamic = "force-static";

async function getImages() {
  try {
    const dir = path.join(process.cwd(), "public", "gallery");
    const files = await fs.readdir(dir);
    return files.filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file)).sort();
  } catch {
    return [];
  }
}

export default async function GalleryPage() {
  const images = await getImages();

  return (
    <>
      <PageHeader eyebrow="Gallery" title="Gallery" description="Photos and moments." />
      <Section>
        {images.length === 0 ? (
          <EmptyState title="No photos yet" description="Photos will appear here." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((file) => (
              <div key={file} className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border">
                <Image
                  src={`/gallery/${file}`}
                  alt="Gallery photo"
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}