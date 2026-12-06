import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { deleteBlogPost, setPostStatus, toggleFeatured } from "@/actions/blog";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminPageHeader, Badge, Card } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { requireAdmin } from "@/lib/auth";
import { cn, formatDate } from "@/lib/utils";
import { listAdminPosts } from "@/services/admin-blog";
import type { PostStatus } from "@/types/blog-admin";

export const metadata = { title: "Blog" };
export const dynamic = "force-dynamic";

const statuses: PostStatus[] = ["draft", "published", "scheduled"];

const tab = (active: boolean) =>
  cn(
    "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-border text-body hover:border-primary hover:text-primary"
  );

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const status = statuses.includes(sp.status as PostStatus) ? (sp.status as PostStatus) : undefined;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const q = sp.q?.trim() || undefined;

  const { rows, total, pages, counts } = await listAdminPosts({ q, status, page });

  const tabs = [
    { label: `All (${counts.all})`, href: "/admin/blog", active: !status },
    { label: `Published (${counts.published})`, href: "/admin/blog?status=published", active: status === "published" },
    { label: `Drafts (${counts.draft})`, href: "/admin/blog?status=draft", active: status === "draft" },
    { label: `Scheduled (${counts.scheduled})`, href: "/admin/blog?status=scheduled", active: status === "scheduled" },
  ];

  return (
    <div>
      <AdminPageHeader
        title="Blog"
        description="Write, edit and publish your posts."
        actions={
          <div className="flex gap-2">
            <Link href="/admin/blog/taxonomy" className={buttonClass("outline")}>
              Categories &amp; tags
            </Link>
            <Link href="/admin/blog/new" className={buttonClass("primary")}>
              <Plus size={16} />
              New post
            </Link>
          </div>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <Link key={t.href} href={t.href} className={tab(t.active)}>
              {t.label}
            </Link>
          ))}
        </div>
        <form action="/admin/blog" method="get" role="search" className="flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search title..."
            aria-label="Search posts"
            className="w-56 rounded-full border border-input bg-card px-4 py-2 text-sm text-foreground outline-none focus:border-primary"
          />
        </form>
      </div>

      <Card className="mt-6 overflow-hidden">
        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title={q || status ? "No posts match" : "No posts yet"}
              description={q || status ? "Try a different filter." : "Create your first post to get started."}
              action={
                <Link href="/admin/blog/new" className={buttonClass("primary")}>
                  New post
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="border-b border-border bg-muted text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Title</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((post) => (
                  <tr key={post.id}>
                    <td className="max-w-xs px-4 py-3">
                      <Link href={`/admin/blog/${post.id}`} className="line-clamp-2 font-medium text-foreground hover:text-primary">
                        {post.title}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">/blogs/{post.slug}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={post.status === "published" ? "primary" : "muted"}>{post.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-body">{post.category || "-"}</td>
                    <td className="px-4 py-3 text-body">
                      {formatDate(post.status === "scheduled" ? post.scheduledFor : post.publishedAt || post.updatedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <form action={toggleFeatured}>
                          <input type="hidden" name="id" value={post.id} />
                          <button type="submit" aria-label={post.featured ? "Remove from featured" : "Mark as featured"} title="Featured" className={post.featured ? "text-primary" : "text-muted-foreground hover:text-primary"}>
                            <Star size={16} fill={post.featured ? "currentColor" : "none"} />
                          </button>
                        </form>
                        <Link href={`/admin/blog/${post.id}`} className="text-primary hover:underline">Edit</Link>
                        {post.status === "published" ? (
                          <form action={setPostStatus}>
                            <input type="hidden" name="id" value={post.id} />
                            <input type="hidden" name="status" value="draft" />
                            <button type="submit" className="text-body hover:text-primary">Unpublish</button>
                          </form>
                        ) : (
                          <form action={setPostStatus}>
                            <input type="hidden" name="id" value={post.id} />
                            <input type="hidden" name="status" value="published" />
                            <button type="submit" className="text-body hover:text-primary">Publish</button>
                          </form>
                        )}
                        <form action={deleteBlogPost}>
                          <input type="hidden" name="id" value={post.id} />
                          <ConfirmButton message={`Delete "${post.title}"? This cannot be undone.`} className="text-destructive hover:underline">
                            Delete
                          </ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Pagination page={page} pages={pages} basePath="/admin/blog" params={{ q, status }} />
      {total > 0 && <p className="mt-3 text-center text-xs text-muted-foreground">{total} post{total > 1 ? "s" : ""}</p>}
    </div>
  );
}