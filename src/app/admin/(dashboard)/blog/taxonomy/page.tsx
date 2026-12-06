import Link from "next/link";
import { deleteCategory, deleteTag, renameCategory } from "@/actions/taxonomy";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { TaxonomyCreate } from "@/components/admin/taxonomy-forms";
import { AdminPageHeader, Card } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getTaxonomy } from "@/services/admin-blog";

export const metadata = { title: "Categories & tags" };
export const dynamic = "force-dynamic";

export default async function TaxonomyPage() {
  await requireAdmin();
  const { categories, tags } = await getTaxonomy();

  return (
    <div>
      <AdminPageHeader
        title="Categories & tags"
        description="Organise your blog posts."
        actions={
          <Link href="/admin/blog" className="text-sm text-primary hover:underline">
            ← Back to posts
          </Link>
        }
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold">Categories</h2>
          <TaxonomyCreate kind="category" />
          {categories.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No categories yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {categories.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-3 py-3">
                  <form action={renameCategory} className="flex min-w-0 flex-1 items-center gap-2">
                    <input type="hidden" name="id" value={c.id} />
                    <input
                      name="name"
                      defaultValue={c.name}
                      required
                      minLength={2}
                      maxLength={60}
                      aria-label={`Rename ${c.name}`}
                      className="w-full min-w-0 rounded-md border border-transparent bg-transparent px-2 py-1.5 text-sm text-foreground outline-none hover:border-input focus:border-primary"
                    />
                    <button type="submit" className="text-sm text-primary hover:underline">Save</button>
                  </form>
                  <span className="text-xs text-muted-foreground">{c.count} post{c.count === 1 ? "" : "s"}</span>
                  <form action={deleteCategory}>
                    <input type="hidden" name="id" value={c.id} />
                    <ConfirmButton message={`Delete category "${c.name}"? Posts keep existing but lose this category.`} className="text-sm text-destructive hover:underline">
                      Delete
                    </ConfirmButton>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold">Tags</h2>
          <TaxonomyCreate kind="tag" />
          {tags.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No tags yet. Tags are also created when you add them to a post.</p>
          ) : (
            <ul className="mt-4 flex flex-wrap gap-2">
              {tags.map((t) => (
                <li key={t.id} className="flex items-center gap-2 rounded-full border border-border px-3 py-1 text-sm">
                  <span className="text-foreground">{t.name}</span>
                  <span className="text-xs text-muted-foreground">{t.count}</span>
                  <form action={deleteTag}>
                    <input type="hidden" name="id" value={t.id} />
                    <ConfirmButton message={`Delete tag "${t.name}"?`} className="text-muted-foreground hover:text-destructive">
                      ×
                    </ConfirmButton>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}