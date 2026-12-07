"use client";

import { useEffect } from "react";
import { buttonClass } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <h1 className="text-xl font-bold">Could not load the dashboard</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Check the database connection and try again.
      </p>
      {error.digest && (
        <p className="mt-3 text-xs text-muted-foreground">Error code: {error.digest}</p>
      )}
      <button type="button" onClick={reset} className={buttonClass("primary", "mt-6")}>
        Try again
      </button>
    </div>
  );
}