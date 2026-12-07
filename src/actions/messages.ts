"use server";

import mongoose, { type Model } from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { ContactMessage } from "@/models";

const M = ContactMessage as unknown as Model<Record<string, unknown>>;

const STATUSES = ["new", "in_progress", "replied", "closed"];

const field = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

function refresh() {
  revalidatePath("/admin/messages");
  revalidatePath("/admin", "layout");
}

/** Message kholda aafai "read" banaune (client bata) */
export async function markMessageRead(id: string) {
  await requireAdmin();
  if (!mongoose.isValidObjectId(id)) return;
  await connectDB();
  await M.updateOne({ _id: id, isRead: false }, { $set: { isRead: true } });
  refresh();
}

export async function toggleMessageRead(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  if (!mongoose.isValidObjectId(id)) return;
  await connectDB();
  const message = await M.findById(id).select("isRead");
  if (!message) return;
  await M.updateOne({ _id: id }, { $set: { isRead: !message.get("isRead") } });
  refresh();
}

export async function updateMessage(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  const status = field(formData, "status");
  const notes = field(formData, "notes").slice(0, 2000);
  if (!mongoose.isValidObjectId(id) || !STATUSES.includes(status)) return;
  await connectDB();
  await M.updateOne({ _id: id }, { $set: { status, notes } });
  refresh();
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  const id = field(formData, "id");
  if (!mongoose.isValidObjectId(id)) return;
  await connectDB();
  await M.deleteOne({ _id: id });
  refresh();
  redirect("/admin/messages");
}