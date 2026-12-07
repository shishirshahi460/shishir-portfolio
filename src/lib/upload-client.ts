export type UploadResult = { url: string; publicId: string; width: number; height: number };
export type FileUploadResult = { url: string; publicId: string; fileName: string };

export const MAX_UPLOAD_MB = 4;

async function post<T>(endpoint: string, file: File): Promise<T> {
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    throw new Error(`File must be under ${MAX_UPLOAD_MB} MB.`);
  }
  const body = new FormData();
  body.append("file", file);
  const res = await fetch(endpoint, { method: "POST", body });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error ?? "Upload failed");
  return data;
}

export const uploadImageFile = (file: File) => post<UploadResult>("/api/admin/upload", file);
export const uploadPdfFile = (file: File) => post<FileUploadResult>("/api/admin/upload-pdf", file);