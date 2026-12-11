"use client";

import { useEffect } from "react";
import { REMEMBERED_CLASS_KEY } from "@/lib/rememberedClass";

export function RememberClass({ classId }: { classId: string }) {
  useEffect(() => {
    localStorage.setItem(REMEMBERED_CLASS_KEY, classId);
  }, [classId]);
  return null;
}
