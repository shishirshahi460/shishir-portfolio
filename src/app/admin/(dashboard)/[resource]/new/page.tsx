import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/ui";
import { ResourceForm } from "@/components/admin/resource-form";
import { requireAdmin } from "@/lib/auth";
import { getResource, toFormValues } from "@/lib/resources";
import { getCategorySuggestions } from "@/services/admin-resource";

export const dynamic = "force-dynamic";

export default async function NewResourcePage({
  params,
}: {
  params: Promise<{ resource: string }>;
}) {
  await requireAdmin();
  const { resource } = await params;
  const cfg = getResource(resource);
  if (!cfg || cfg.singleton) notFound();

  const categoryField = cfg.fields.find((f) => f.type === "categoryName");
  const suggestions = categoryField?.categoryKind
    ? await getCategorySuggestions(categoryField.categoryKind)
    : [];

  return (
    <div>
      <AdminPageHeader
        title={`Add ${cfg.label.toLowerCase()}`}
        actions={
          <Link href={`/admin/${cfg.key}`} className="text-sm text-primary hover:underline">
            ← Back to {cfg.plural.toLowerCase()}
          </Link>
        }
      />
      <ResourceForm config={cfg} initial={toFormValues(cfg, null)} categorySuggestions={suggestions} />
    </div>
  );
}