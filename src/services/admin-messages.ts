import "server-only";
import mongoose, { type Model } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { ContactMessage } from "@/models";

const M = ContactMessage as unknown as Model<Record<string, unknown>>;

function plain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value ?? null)) as T;
}

export const MESSAGES_PER_PAGE = 20;

export type MessageRow = {
  id: string;
  name: string;
  email: string;
  subject: string;
  isRead: boolean;
  status: string;
  source: string;
  createdAt: string;
};

export type MessageDetail = MessageRow & { message: string; notes: string };

type Raw = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message?: string;
  notes?: string;
  isRead: boolean;
  status: string;
  source?: string;
  createdAt: string;
};

const toRow = (d: Raw): MessageRow => ({
  id: d._id,
  name: d.name,
  email: d.email,
  subject: d.subject,
  isRead: d.isRead,
  status: d.status,
  source: d.source ?? "contact-form",
  createdAt: d.createdAt,
});

export async function listMessages(opts: { unreadOnly: boolean; page: number }) {
  await connectDB();
  const filter = opts.unreadOnly ? { isRead: false } : {};
  const [docs, total, all, unread] = await Promise.all([
    M.find(filter)
      .sort({ createdAt: -1 })
      .skip((opts.page - 1) * MESSAGES_PER_PAGE)
      .limit(MESSAGES_PER_PAGE)
      .select("name email subject isRead status source createdAt")
      .lean(),
    M.countDocuments(filter),
    M.countDocuments(),
    M.countDocuments({ isRead: false }),
  ]);
  return {
    rows: plain<Raw[]>(docs).map(toRow),
    total,
    pages: Math.max(1, Math.ceil(total / MESSAGES_PER_PAGE)),
    counts: { all, unread },
  };
}

export async function getMessage(id: string): Promise<MessageDetail | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  await connectDB();
  const doc = plain<Raw | null>(await M.findById(id).lean());
  if (!doc) return null;
  return { ...toRow(doc), message: doc.message ?? "", notes: doc.notes ?? "" };
}