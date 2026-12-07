import Link from "next/link";
import { Pagination } from "@/components/ui/pagination";
import { AdminPageHeader, Badge, Card } from "@/components/admin/ui";
import { EmptyState } from "@/components/ui/empty-state";
import { requireAdmin } from "@/lib/auth";
import { cn, formatDate } from "@/lib/utils";
import { listMessages } from "@/services/admin-messages";

export const metadata = { title: "Messages" };
export const dynamic = "force-dynamic";

const tab = (active: boolean) =>
  cn(
    "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border text-body hover:border-primary hover:text-primary"
  );

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; page?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const unreadOnly = sp.filter === "unread";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const { rows, pages, counts } = await listMessages({ unreadOnly, page });

  return (
    <div>
      <AdminPageHeader title="Messages" description="Messages sent from your contact and hire-me forms." />

      <div className="flex flex-wrap gap-2">
        <Link href="/admin/messages" className={tab(!unreadOnly)}>
          All ({counts.all})
        </Link>
        <Link href="/admin/messages?filter=unread" className={tab(unreadOnly)}>
          Unread ({counts.unread})
        </Link>
      </div>

      <Card className="mt-6 overflow-hidden">
        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title={unreadOnly ? "No unread messages" : "No messages yet"}
              description="New messages from the website will appear here."
            />
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/admin/messages/${m.id}`}
                  className="flex items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted"
                >
                  <div className="min-w-0">
                    <p className={cn("truncate text-sm", m.isRead ? "text-body" : "font-semibold text-foreground")}>
                      {m.name} <span className="font-normal text-muted-foreground">{m.email}</span>
                    </p>
                    <p className={cn("truncate text-sm", m.isRead ? "text-muted-foreground" : "text-foreground")}>
                      {m.subject}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-xs text-muted-foreground">{formatDate(m.createdAt)}</span>
                    <div className="flex gap-1.5">
                      {m.source === "hire-me" && <Badge>hire me</Badge>}
                      {!m.isRead && <Badge tone="primary">New</Badge>}
                      {m.isRead && m.status !== "new" && <Badge>{m.status.replace("_", " ")}</Badge>}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Pagination page={page} pages={pages} basePath="/admin/messages" params={{ filter: unreadOnly ? "unread" : undefined }} />
    </div>
  );
}