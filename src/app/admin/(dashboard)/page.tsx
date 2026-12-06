import Link from "next/link";
import {
  CheckCircle2,
  FileText,
  FolderKanban,
  Mail,
  MailOpen,
  Pencil,
} from "lucide-react";
import { AdminPageHeader, Badge, Card, StatCard } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { getDashboardStats } from "@/services/admin";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const admin = await requireAdmin();
  const { counts, content, recentMessages, activity } = await getDashboardStats();

  const contentStats = [
    ["Skills", content.skills],
    ["Services", content.services],
    ["Experience", content.experience],
    ["Education", content.education],
    ["Certifications", content.certifications],
    ["Categories", content.categories],
    ["Tags", content.tags],
  ] as const;

  return (
    <div>
      <AdminPageHeader
        title="Dashboard"
        description={`Welcome back, ${admin.name}. Here is what is happening on your website.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Projects" value={counts.projects} Icon={FolderKanban} />
        <StatCard
          label="Blog posts"
          value={counts.posts}
          hint={counts.scheduled ? `${counts.scheduled} scheduled` : undefined}
          Icon={FileText}
        />
        <StatCard label="Published posts" value={counts.published} Icon={CheckCircle2} />
        <StatCard label="Draft posts" value={counts.drafts} Icon={Pencil} />
        <StatCard label="Messages" value={counts.messages} Icon={Mail} />
        <StatCard label="Unread messages" value={counts.unread} Icon={MailOpen} />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-lg font-semibold">Recent messages</h2>
          {recentMessages.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No messages yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {recentMessages.map((message) => (
                <li key={message._id} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {message.name}
                      <span className="ml-2 font-normal text-muted-foreground">
                        {message.email}
                      </span>
                    </p>
                    <p className="truncate text-sm text-body">{message.subject}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {!message.isRead && <Badge tone="primary">New</Badge>}
                    <span className="text-xs text-muted-foreground">
                      {formatDate(message.createdAt)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold">Recent activity</h2>
          {activity.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Nothing yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {activity.map((item, index) => (
                <li key={`${item.date}-${index}`} className="flex items-start justify-between gap-4 py-3">
                  <p className="text-sm text-body">{item.text}</p>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatDate(item.date)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-6 p-6">
        <h2 className="text-lg font-semibold">Website content</h2>
        <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-7">
          {contentStats.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs uppercase tracking-widest text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-2xl font-bold text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-sm text-muted-foreground">
          Content with a count of 0 uses the built-in default text on the public website until
          you add your own in the admin modules.{" "}
          <Link href="/" target="_blank" className="text-primary hover:underline">
            View website
          </Link>
        </p>
      </Card>
    </div>
  );
}