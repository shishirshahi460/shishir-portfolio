import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail } from "lucide-react";
import { deleteMessage, toggleMessageRead, updateMessage } from "@/actions/messages";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { MarkRead } from "@/components/admin/mark-read";
import { AdminPageHeader, Badge, Card } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { getMessage } from "@/services/admin-messages";

export const metadata = { title: "Message" };
export const dynamic = "force-dynamic";

const inputClass =
  "w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export default async function MessageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const message = await getMessage(id);
  if (!message) notFound();

  const mailto = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;

  return (
    <div>
      <MarkRead id={message.id} isRead={message.isRead} />

      <AdminPageHeader
        title={message.subject}
        actions={
          <Link href="/admin/messages" className="text-sm text-primary hover:underline">
            ← Back to messages
          </Link>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="p-6">
          <dl className="grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs uppercase tracking-widest text-muted-foreground">From</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{message.name}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-widest text-muted-foreground">Email</dt>
              <dd className="mt-1 break-all text-sm text-foreground">{message.email}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-widest text-muted-foreground">Received</dt>
              <dd className="mt-1 text-sm text-foreground">{formatDate(message.createdAt)}</dd>
            </div>
          </dl>

          <div className="mt-4 flex gap-2">
            <Badge tone={message.isRead ? "muted" : "primary"}>{message.isRead ? "Read" : "Unread"}</Badge>
            <Badge>{message.source === "hire-me" ? "Hire me form" : "Contact form"}</Badge>
          </div>

          <hr className="my-6 border-border" />
          <p className="whitespace-pre-wrap text-base leading-relaxed text-body">{message.message}</p>

          <a href={mailto} className={buttonClass("primary", "mt-8")}>
            <Mail size={16} />
            Reply by email
          </a>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <form action={updateMessage} className="space-y-4">
              <input type="hidden" name="id" value={message.id} />
              <div>
                <label htmlFor="status" className="mb-1.5 block text-sm font-medium text-foreground">
                  Status
                </label>
                <select id="status" name="status" defaultValue={message.status} className={inputClass}>
                  <option value="new">New</option>
                  <option value="in_progress">In progress</option>
                  <option value="replied">Replied</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div>
                <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-foreground">
                  Private notes
                </label>
                <textarea id="notes" name="notes" rows={4} maxLength={2000} defaultValue={message.notes} className={inputClass} />
              </div>
              <button type="submit" className={buttonClass("outline", "w-full")}>
                Save
              </button>
            </form>
          </Card>

          <Card className="space-y-3 p-5">
            <form action={toggleMessageRead}>
              <input type="hidden" name="id" value={message.id} />
              <button type="submit" className="w-full rounded-md border border-border px-3 py-2 text-sm text-foreground hover:border-primary hover:text-primary">
                Mark as {message.isRead ? "unread" : "read"}
              </button>
            </form>
            <form action={deleteMessage}>
              <input type="hidden" name="id" value={message.id} />
              <ConfirmButton
                message="Delete this message? This cannot be undone."
                className="w-full rounded-md border border-border px-3 py-2 text-sm text-destructive hover:border-destructive"
              >
                Delete message
              </ConfirmButton>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}