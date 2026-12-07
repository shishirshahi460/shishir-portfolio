import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { uploadPdf } from "@/lib/cloudinary";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 4 * 1024 * 1024;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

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
  if (file.size > MAX_BYTES) return fail("File must be under 4 MB.", 413);

  const buffer = Buffer.from(await file.arrayBuffer());
  // Asal PDF ho ki (magic bytes)
  if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return fail("Only PDF files are allowed.", 415);
  }

  try {
    return NextResponse.json(await uploadPdf(buffer, file.name));
  } catch (error) {
    console.error("[upload-pdf]", error);
    return fail("Upload failed. Check the Cloudinary settings.", 500);
  }
}