import { AdminPageHeader } from "@/components/admin/ui";
import { ResourceForm } from "@/components/admin/resource-form";
import { defaultProfile } from "@/data/defaults";
import { requireAdmin } from "@/lib/auth";
import { RESOURCES, toFormValues } from "@/lib/resources";
import { getSingleton } from "@/services/admin-resource";

export const metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function ProfileAdminPage() {
  await requireAdmin();
  const cfg = RESOURCES.profile;
  const doc = await getSingleton(cfg);
  // Abhi samma save gareko chhaina vane, public site ma dekhine text prefill huncha
  const initial = toFormValues(cfg, doc ?? (defaultProfile as unknown as Record<string, unknown>));

  return (
    <div>
      <AdminPageHeader title="Profile" description={cfg.description} />
      <ResourceForm config={cfg} initial={initial} />
    </div>
  );
}