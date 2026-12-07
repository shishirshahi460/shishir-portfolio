import { AdminPageHeader } from "@/components/admin/ui";
import { ResourceForm } from "@/components/admin/resource-form";
import { requireAdmin } from "@/lib/auth";
import { primaryNav } from "@/lib/nav";
import { RESOURCES, toFormValues } from "@/lib/resources";
import { siteConfig } from "@/lib/site";
import { getSingleton } from "@/services/admin-resource";

export const metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsAdminPage() {
  await requireAdmin();
  const cfg = RESOURCES.settings;
  const doc = await getSingleton(cfg);

  const seed =
    doc ??
    ({
      siteTitle: siteConfig.name,
      titleTemplate: `%s | ${siteConfig.name}`,
      description: siteConfig.description,
      navigation: primaryNav.map((item, order) => ({
        label: item.name,
        href: item.href,
        visible: true,
        order,
      })),
      appearance: { defaultTheme: "dark" },
      seo: { googleVerification: siteConfig.googleVerification, noindex: false },
    } as Record<string, unknown>);

  return (
    <div>
      <AdminPageHeader title="Settings" description={cfg.description} />
      <ResourceForm config={cfg} initial={toFormValues(cfg, seed)} />
    </div>
  );
}