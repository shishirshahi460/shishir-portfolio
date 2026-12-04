import { redirect } from "next/navigation";
import { getProfile } from "@/services/content";

export const dynamic = "force-dynamic";

export async function GET() {
  const profile = await getProfile();
  redirect(profile.resume?.url || "/resume.pdf");
}