export type UploadResult = { url: string; publicId: string; width: number; height: number };

export const MAX_UPLOAD_MB = 4;

export async function uploadImageFile(file: File): Promise<UploadResult> {
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    throw new Error(`Image must be under ${MAX_UPLOAD_MB} MB.`);
  }
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const data = (await res.json().catch(() => ({}))) as UploadResult & { error?: string };
  if (!res.ok) throw new Error(data.error ?? "Upload failed");
  return data;
}