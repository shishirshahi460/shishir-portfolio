"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import {
  createCategory,
  createTag,
  type TaxonomyState,
} from "@/actions/taxonomy";
import { buttonClass } from "@/components/ui/button";

const initialState: TaxonomyState = { ok: false, message: "" };

export function TaxonomyCreate({ kind }: { kind: "category" | "tag" }) {
  const [state, action, pending] = useActionState(
    kind === "category" ? createCategory : createTag,
    initialState
  );

  useEffect(() => {
    if (!state.message) return;
    if (state.ok) toast.success(state.message);
    else toast.error(state.message);
  }, [state]);

  return (
    <form action={action} className="flex gap-2">
      <input
        name="name"
        required
        minLength={2}
        maxLength={kind === "category" ? 60 : 40}
        placeholder={kind === "category" ? "New category" : "New tag"}
        className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
      <button type="submit" disabled={pending} className={buttonClass("primary", "px-4")}>
        <Plus size={16} />
        Add
      </button>
    </form>
  );
}