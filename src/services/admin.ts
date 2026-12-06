import "server-only";
import type { Model } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import {
  Blog,
  Category,
  Certification,
  ContactMessage,
  Education,
  Experience,
  Project,
  Service,
  Skill,
  Tag,
} from "@/models";

type AnyModel = Model<Record<string, unknown>>;
const M = (model: unknown) => model as AnyModel;

function plain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value ?? null)) as T;
}

export async function getUnreadMessageCount() {
  try {
    await connectDB();
    return await M(ContactMessage).countDocuments({ isRead: false });
  } catch {
    return 0;
  }
}

export type ActivityItem = { type: "message" | "post" | "project"; text: string; date: string };

type RecentMessage = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  isRead: boolean;
  createdAt: string;
};

export type DashboardStats = {
  counts: {
    projects: number;
    posts: number;
    published: number;
    drafts: number;
    scheduled: number;
    messages: number;
    unread: number;
  };
  content: {
    skills: number;
    services: number;
    experience: number;
    education: number;
    certifications: number;
    categories: number;
    tags: number;
  };
  recentMessages: RecentMessage[];
  activity: ActivityItem[];
};

export async function getDashboardStats(): Promise<DashboardStats> {
  await connectDB();
  const count = (model: unknown, filter: Record<string, unknown> = {}) =>
    M(model).countDocuments(filter);

  const [
    projects,
    posts,
    published,
    drafts,
    scheduled,
    messages,
    unread,
    skills,
    services,
    experience,
    education,
    certifications,
    categories,
    tags,
    recentMessagesRaw,
    recentPostsRaw,
    recentProjectsRaw,
  ] = await Promise.all([
    count(Project),
    count(Blog),
    count(Blog, { status: "published" }),
    count(Blog, { status: "draft" }),
    count(Blog, { status: "scheduled" }),
    count(ContactMessage),
    count(ContactMessage, { isRead: false }),
    count(Skill),
    count(Service),
    count(Experience),
    count(Education),
    count(Certification),
    count(Category),
    count(Tag),
    M(ContactMessage)
      .find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name email subject isRead createdAt")
      .lean(),
    M(Blog).find().sort({ updatedAt: -1 }).limit(5).select("title status updatedAt").lean(),
    M(Project).find().sort({ updatedAt: -1 }).limit(5).select("title status updatedAt").lean(),
  ]);

  const recentMessages = plain<RecentMessage[]>(recentMessagesRaw);
  const recentPosts = plain<{ title: string; status: string; updatedAt: string }[]>(recentPostsRaw);
  const recentProjects = plain<{ title: string; status: string; updatedAt: string }[]>(
    recentProjectsRaw
  );

  const activity: ActivityItem[] = [
    ...recentMessages.map((m) => ({
      type: "message" as const,
      text: `New message from ${m.name}: ${m.subject}`,
      date: m.createdAt,
    })),
    ...recentPosts.map((p) => ({
      type: "post" as const,
      text: `Blog post "${p.title}" updated (${p.status})`,
      date: p.updatedAt,
    })),
    ...recentProjects.map((p) => ({
      type: "project" as const,
      text: `Project "${p.title}" updated (${p.status})`,
      date: p.updatedAt,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 8);

  return {
    counts: { projects, posts, published, drafts, scheduled, messages, unread },
    content: { skills, services, experience, education, certifications, categories, tags },
    recentMessages,
    activity,
  };
}