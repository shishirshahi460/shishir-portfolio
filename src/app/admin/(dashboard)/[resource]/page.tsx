import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Plus } from "lucide-react";
import { deleteResource } from "@/actions/resource";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AdminPageHeader, Badge, Card } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { requireAdmin } from "@/lib/auth";
import { getResource, type ColumnConfig } from "@/lib/resources";
import { formatDate } from "@/lib/utils";
import { listResource } from "@/services/admin-resource";

export const dynamic = "force-dynamic";

type Row = Record<string, unknown>;

function Cell({ column, row }: { column: ColumnConfig; row: Row }) {
  const raw =
    column.type === "category"
      ? (row.category as { name?: string } | null | undefined)?.name
      : row[column.name];

  switch (column.type) {
    case "boolean":
      return raw ? <Check size={16} className="text-primary" aria-label="Yes" /> : <span className="text-muted-foreground">-</span>;
    case "badge":
      return raw ? <Badge tone={raw === "published" ? "primary" : "muted"}>{String(raw)}</Badge> : <span className="text-muted-foreground">-</span>;
    case "tags":
      return Array.isArray(raw) && raw.length ? (
        <span className="line-clamp-1 text-body">{raw.join(", ")}</span>
      ) : (
        <span className="text-muted-foreground">-</span>
      );
    case "date":
      return <span className="text-body">{raw ? formatDate(String(raw)) : "-"}</span>;
    default:
      return <span className="text-body">{raw === undefined || raw === null || raw === "" ? "-" : String(raw)}</span>;
  }
}

export default async function ResourceListPage({
  params,
  searchParams,
}: {
  params: Promise<{ resource: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { resource } = await params;
  const sp = await searchParams;
  const cfg = getResource(resource);
  if (!cfg || cfg.singleton) notFound();

  const rows = await listResource(cfg);
  const columns = cfg.columns ?? [];
  const titleColumn = columns[0]?.name ?? "title";

  return (
    <div>
      <AdminPageHeader
        title={cfg.plural}
        description={cfg.description}
        actions={
          <Link href={`/admin/${cfg.key}/new`} className={buttonClass("primary")}>
            <Plus size={16} />
            Add {cfg.label.toLowerCase()}
          </Link>
        }
      />

      {sp.saved && (
        <p className="mb-6 rounded-md border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-primary">
          Saved.
        </p>
      )}

      <Card className="overflow-hidden">
        {rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title={`No ${cfg.plural.toLowerCase()} yet`}
              description={`Add your first ${cfg.label.toLowerCase()}.`}
              action={
                <Link href={`/admin/${cfg.key}/new`} className={buttonClass("primary")}>
                  Add {cfg.label.toLowerCase()}
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="border-b border-border bg-muted text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  {columns.map((c) => (
                    <th key={c.name} className="px-4 py-3 font-semibold">
                      {c.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => {
                  const id = String(row._id);
                  return (
                    <tr key={id}>
                      {columns.map((c) => (
                        <td key={c.name} className="max-w-xs px-4 py-3">
                          {c.name === titleColumn ? (
                            <Link href={`/admin/${cfg.key}/${id}`} className="line-clamp-2 font-medium text-foreground hover:text-primary">
                              {String(row[c.name] ?? "Untitled")}
                            </Link>
                          ) : (
                            <Cell column={c} row={row} />
                          )}
                        </td>
                      ))}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-4">
                          <Link href={`/admin/${cfg.key}/${id}`} className="text-primary hover:underline">
                            Edit
                          </Link>
                          <form action={deleteResource.bind(null, cfg.key)}>
                            <input type="hidden" name="id" value={id} />
                            <ConfirmButton message={`Delete this ${cfg.label.toLowerCase()}? This cannot be undone.`} className="text-destructive hover:underline">
                              Delete
                            </ConfirmButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}