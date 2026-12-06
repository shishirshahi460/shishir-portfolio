import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { getUnreadMessageCount } from "@/services/admin";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const unread = await getUnreadMessageCount();

  return (
    <AdminShell admin={{ name: admin.name, email: admin.email }} unread={unread}>
      {children}
    </AdminShell>
  );
}