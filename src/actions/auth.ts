"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import type { Model } from "mongoose";
import { z } from "zod";
import { env } from "@/lib/env";
import { getRequestMeta } from "@/lib/http";
import { connectDB } from "@/lib/mongodb";
import { rateLimit } from "@/lib/rate-limit";
import { createSession, destroySession } from "@/lib/session";
import { Admin } from "@/models";

const AdminModel = Admin as unknown as Model<Record<string, unknown>>;

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

// Admin nabhetda pani password compare garne (timing se admin ko pata nalagos)
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(160),
  password: z.string().min(1).max(200),
});

type AdminRecord = {
  _id: unknown;
  passwordHash?: string;
  role?: string;
  isActive?: boolean;
  failedLoginCount?: number;
  lockUntil?: Date | string | null;
};

export type LoginState = { ok: boolean; message: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: "Enter a valid email and password." };
  }
  if (!env.SESSION_SECRET) {
    return { ok: false, message: "Server is not configured (SESSION_SECRET is missing)." };
  }

  const { email, password } = parsed.data;
  const { ipHash } = await getRequestMeta();

  // IP bata dherai attempt: 15 minute ma 10
  const limit = await rateLimit(ipHash, { prefix: "admin-login", limit: 10, windowSeconds: 900 });
  if (!limit.success) {
    return { ok: false, message: "Too many attempts. Please try again later." };
  }

  let adminId = "";
  let role = "admin";

  try {
    await connectDB();
    const admin = (await AdminModel.findOne({ email })
      .select("+passwordHash")
      .lean()) as AdminRecord | null;

    // Account lock
    if (admin?.lockUntil && new Date(admin.lockUntil) > new Date()) {
      await bcrypt.compare(password, DUMMY_HASH);
      return {
        ok: false,
        message: `Too many failed attempts. Try again in ${LOCK_MINUTES} minutes.`,
      };
    }

    const valid = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);

    if (!admin || !admin.isActive || !valid) {
      if (admin) {
        const failed = (admin.failedLoginCount ?? 0) + 1;
        const update =
          failed >= MAX_FAILED
            ? {
                failedLoginCount: 0,
                lockUntil: new Date(Date.now() + LOCK_MINUTES * 60 * 1000),
              }
            : { failedLoginCount: failed };
        await AdminModel.updateOne({ _id: admin._id }, { $set: update });
      }
      return { ok: false, message: "Invalid email or password." };
    }

    await AdminModel.updateOne(
      { _id: admin._id },
      { $set: { failedLoginCount: 0, lastLoginAt: new Date() }, $unset: { lockUntil: "" } }
    );
    adminId = String(admin._id);
    role = String(admin.role ?? "admin");
  } catch (error) {
    console.error("[login]", error);
    return { ok: false, message: "Something went wrong. Please try again." };
  }

  await createSession(adminId, role);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}