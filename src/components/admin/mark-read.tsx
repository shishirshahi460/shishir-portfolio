"use client";

import { useEffect } from "react";
import { markMessageRead } from "@/actions/messages";

/** Message khuldaa aafai read banaune */
export function MarkRead({ id, isRead }: { id: string; isRead: boolean }) {
  useEffect(() => {
    if (!isRead) void markMessageRead(id);
  }, [id, isRead]);
  return null;
}