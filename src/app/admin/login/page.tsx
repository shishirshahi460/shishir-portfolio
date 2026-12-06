import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Brand } from "@/components/layout/brand";
import { getCurrentAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  if (await getCurrentAdmin()) redirect("/admin");

  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Brand />
          <h1 className="mt-6 text-2xl font-bold">Admin sign in</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Authorised access only.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-sm">
          <Link href="/" className="text-muted-foreground hover:text-primary">
            ← Back to website
          </Link>
        </p>
      </div>
    </div>
  );
}