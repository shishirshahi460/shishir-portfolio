"use client";

import { useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { FileText, ImagePlus, Plus, X } from "lucide-react";
import type { FileValue, ImageValue } from "@/lib/resources";
import { uploadImageFile, uploadPdfFile } from "@/lib/upload-client";

const smallInput =
  "w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground outline-none focus:border-primary";

const dropClass =
  "flex cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground hover:border-primary hover:text-primary";

export function ImageField({
  name,
  value,
  onChange,
}: {
  name: string;
  value: ImageValue;
  onChange: (value: ImageValue) => void;
}) {
  const [busy, setBusy] = useState(false);

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const image = await uploadImageFile(file);
      onChange({ url: image.url, publicId: image.publicId, alt: value.alt });
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <input type="hidden" name={`${name}__url`} value={value.url} />
      <input type="hidden" name={`${name}__publicId`} value={value.publicId} />
      <input type="hidden" name={`${name}__alt`} value={value.alt} />

      {value.url ? (
        <div className="relative max-w-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value.url} alt={value.alt} className="max-h-56 w-full rounded-md border border-border object-cover" />
          <button
            type="button"
            aria-label="Remove image"
            onClick={() => onChange({ url: "", publicId: "", alt: "" })}
            className="absolute right-2 top-2 rounded-full bg-background/90 p-1.5 text-foreground shadow hover:text-destructive"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <label className={`${dropClass} max-w-sm`}>
          <ImagePlus size={22} />
          {busy ? "Uploading..." : "Upload image (JPG, PNG, WebP, GIF, max 4 MB)"}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={pick} disabled={busy} />
        </label>
      )}

      {value.url && (
        <input
          value={value.alt}
          onChange={(e) => onChange({ ...value, alt: e.target.value })}
          placeholder="Alt text (describe the image)"
          maxLength={200}
          className={`${smallInput} max-w-sm`}
        />
      )}
    </div>
  );
}

export function GalleryField({
  name,
  value,
  onChange,
}: {
  name: string;
  value: ImageValue[];
  onChange: (value: ImageValue[]) => void;
}) {
  const [busy, setBusy] = useState(false);

  const add = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    setBusy(true);
    const next = [...value];
    for (const file of files) {
      if (next.length >= 12) {
        toast.error("Up to 12 images allowed");
        break;
      }
      try {
        const image = await uploadImageFile(file);
        next.push({ url: image.url, publicId: image.publicId, alt: "" });
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Upload failed");
      }
    }
    onChange(next);
    setBusy(false);
  };

  return (
    <div className="space-y-3">
      <input type="hidden" name={name} value={JSON.stringify(value)} />
      {value.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {value.map((image, index) => (
            <li key={image.url} className="space-y-2">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt={image.alt} className="aspect-video w-full rounded-md border border-border object-cover" />
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                  className="absolute right-2 top-2 rounded-full bg-background/90 p-1.5 text-foreground shadow hover:text-destructive"
                >
                  <X size={14} />
                </button>
              </div>
              <input
                value={image.alt}
                onChange={(e) => onChange(value.map((v, i) => (i === index ? { ...v, alt: e.target.value } : v)))}
                placeholder="Alt text"
                maxLength={200}
                className={smallInput}
              />
            </li>
          ))}
        </ul>
      )}
      <label className={`${dropClass} max-w-sm py-5`}>
        <Plus size={20} />
        {busy ? "Uploading..." : "Add images"}
        <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={add} disabled={busy} />
      </label>
    </div>
  );
}

export function FileField({
  name,
  value,
  onChange,
}: {
  name: string;
  value: FileValue;
  onChange: (value: FileValue) => void;
}) {
  const [busy, setBusy] = useState(false);

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const uploaded = await uploadPdfFile(file);
      onChange(uploaded);
      toast.success("File uploaded. Save to apply.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <input type="hidden" name={`${name}__url`} value={value.url} />
      <input type="hidden" name={`${name}__publicId`} value={value.publicId} />
      <input type="hidden" name={`${name}__fileName`} value={value.fileName} />

      {value.url ? (
        <div className="flex max-w-sm items-center gap-3 rounded-md border border-border bg-card px-4 py-3">
          <FileText size={20} className="shrink-0 text-primary" />
          <a href={value.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-sm text-foreground hover:text-primary">
            {value.fileName || "Uploaded file"}
          </a>
          <button
            type="button"
            aria-label="Remove file"
            onClick={() => onChange({ url: "", publicId: "", fileName: "" })}
            className="text-muted-foreground hover:text-destructive"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <label className={`${dropClass} max-w-sm`}>
          <FileText size={22} />
          {busy ? "Uploading..." : "Upload PDF (max 4 MB)"}
          <input type="file" accept="application/pdf" className="hidden" onChange={pick} disabled={busy} />
        </label>
      )}
    </div>
  );
}