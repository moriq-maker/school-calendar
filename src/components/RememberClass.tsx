"use client";

import { useEffect } from "react";
import { REMEMBERED_CLASS_COOKIE, REMEMBERED_CLASS_KEY } from "@/lib/rememberedClass";

export function RememberClass({ classId }: { classId: string }) {
  useEffect(() => {
    localStorage.setItem(REMEMBERED_CLASS_KEY, classId);
    document.cookie = `${REMEMBERED_CLASS_COOKIE}=${classId}; path=/; max-age=31536000; samesite=lax`;
  }, [classId]);
  return null;
}
