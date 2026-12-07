import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { env } from "@/lib/env";

function configure() {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary env (CLOUDINARY_*) set chhaina");
  }
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export type UploadedImage = { url: string; publicId: string; width: number; height: number };
export type UploadedFile = { url: string; publicId: string; fileName: string };

export function uploadImage(buffer: Buffer, folder = "portfolio/blog"): Promise<UploadedImage> {
  configure();
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          resource_type: "image",
          allowed_formats: ["jpg", "jpeg", "png", "webp", "gif"],
          unique_filename: true,
          overwrite: false,
        },
        (error, result) => {
          if (error || !result) return reject(error ?? new Error("Upload failed"));
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height,
          });
        }
      )
      .end(buffer);
  });
}

export function uploadPdf(buffer: Buffer, originalName: string): Promise<UploadedFile> {
  configure();
  const base =
    originalName
      .replace(/\.pdf$/i, "")
      .replace(/[^a-z0-9_-]+/gi, "-")
      .slice(0, 60) || "document";
  const fileName = `${base}.pdf`;

  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "portfolio/files",
          resource_type: "raw",
          public_id: `${base}-${Date.now().toString(36)}.pdf`,
          overwrite: false,
        },
        (error, result) => {
          if (error || !result) return reject(error ?? new Error("Upload failed"));
          resolve({ url: result.secure_url, publicId: result.public_id, fileName });
        }
      )
      .end(buffer);
  });
}

export async function deleteImage(publicId: string) {
  configure();
  await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}