import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/ui";
import { ResourceForm } from "@/components/admin/resource-form";
import { requireAdmin } from "@/lib/auth";
import { getResource, toFormValues } from "@/lib/resources";
import { getCategorySuggestions, getResourceDoc } from "@/services/admin-resource";

export const dynamic = "force-dynamic";

export default async function EditResourcePage({
  params,
}: {
  params: Promise<{ resource: string; id: string }>;
}) {
  await requireAdmin();
  const { resource, id } = await params;
  const cfg = getResource(resource);
  if (!cfg || cfg.singleton) notFound();

  const doc = await getResourceDoc(cfg, id);
  if (!doc) notFound();

  const categoryField = cfg.fields.find((f) => f.type === "categoryName");
  const suggestions = categoryField?.categoryKind
    ? await getCategorySuggestions(categoryField.categoryKind)
    : [];

  return (
    <div>
      <AdminPageHeader
        title={`Edit ${cfg.label.toLowerCase()}`}
        actions={
          <Link href={`/admin/${cfg.key}`} className="text-sm text-primary hover:underline">
            ← Back to {cfg.plural.toLowerCase()}
          </Link>
        }
      />
      <ResourceForm
        key={id}
        config={cfg}
        id={id}
        initial={toFormValues(cfg, doc)}
        categorySuggestions={suggestions}
      />
    </div>
  );
}