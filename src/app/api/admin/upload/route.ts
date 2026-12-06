import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 4 * 1024 * 1024;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

// File ko asal type (MIME/extension ma bharosa nagarne)
function isAllowedImage(buf: Buffer) {
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png = buf
    .subarray(0, 8)
    .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const gif = buf.subarray(0, 4).toString("ascii") === "GIF8";
  const webp =
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP";
  return jpeg || png || gif || webp;
}

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return fail("Unauthorized", 401);

  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) {
    return fail("Forbidden", 403);
  }

  const limit = await rateLimit(admin.id, { prefix: "admin-upload", limit: 30, windowSeconds: 600 });
  if (!limit.success) return fail("Too many uploads. Try again later.", 429);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail("No file uploaded.", 400);
  if (file.size === 0) return fail("File is empty.", 400);
  if (file.size > MAX_BYTES) return fail("Image must be under 4 MB.", 413);

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!isAllowedImage(buffer)) {
    return fail("Only JPG, PNG, WebP or GIF images are allowed.", 415);
  }

  try {
    return NextResponse.json(await uploadImage(buffer));
  } catch (error) {
    console.error("[upload]", error);
    return fail("Upload failed. Check the Cloudinary settings.", 500);
  }
}