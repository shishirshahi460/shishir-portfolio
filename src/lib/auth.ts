import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { Model } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { readSession } from "@/lib/session";
import { Admin } from "@/models";

const AdminModel = Admin as unknown as Model<Record<string, unknown>>;

export type CurrentAdmin = { id: string; name: string; email: string; role: string };

type AdminRecord = {
  _id: unknown;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  sessionsValidAfter?: Date | string | null;
};

/** Cookie + database dubai check (admin hatayeko/inactive/reset bhaye session invalid) */
export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  const session = await readSession();
  if (!session) return null;

  try {
    await connectDB();
    const admin = (await AdminModel.findById(session.sub)
      .select("name email role isActive sessionsValidAfter")
      .lean()) as AdminRecord | null;

    if (!admin || !admin.isActive) return null;

    if (admin.sessionsValidAfter) {
      const validAfter = new Date(admin.sessionsValidAfter).getTime();
      if (session.iat * 1000 < validAfter) return null;
    }

    return {
      id: String(admin._id),
      name: admin.name,
      email: admin.email,
      role: String(admin.role ?? "admin"),
    };
  } catch (error) {
    console.error("[auth]", error);
    return null;
  }
});

/** Page, layout ra pratyek Server Action ko suruma */
export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}