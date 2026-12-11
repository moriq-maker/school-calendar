"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { REMEMBERED_CLASS_KEY, resolveRememberedClass } from "@/lib/rememberedClass";
import type { ClassInfo } from "@/lib/types";

export function ClassPicker({ classes, autoRedirect }: { classes: ClassInfo[]; autoRedirect: boolean }) {
  const router = useRouter();
  const [checking, setChecking] = useState(autoRedirect);

  useEffect(() => {
    if (!autoRedirect) return;
    const stored = localStorage.getItem(REMEMBERED_CLASS_KEY);
    const id = resolveRememberedClass(stored, classes);
    if (id) {
      router.replace(`/c/${id}/schedule`);
    } else {
      if (stored) localStorage.removeItem(REMEMBERED_CLASS_KEY);
      setChecking(false);
    }
  }, [autoRedirect, classes, router]);

  if (checking) return <p style={{ padding: 16 }}>読み込み中…</p>;

  const departments = [...new Set(classes.map((c) => c.departmentName))];
  if (departments.length === 0) {
    return <p style={{ padding: 16 }}>クラスがまだ登録されていません。</p>;
  }

  return (
    <main style={{ padding: 16, maxWidth: 480, margin: "0 auto" }}>
      <h1 style={{ fontSize: 20 }}>クラスを選んでください</h1>
      {departments.map((name) => (
        <section key={name} style={{ margin: "16px 0" }}>
          <h2 style={{ fontSize: 16, margin: "0 0 8px" }}>{name}</h2>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {classes
              .filter((c) => c.departmentName === name)
              .map((c) => (
                <Link
                  key={c.id}
                  href={`/c/${c.id}/schedule`}
                  style={{ padding: "12px 20px", border: "1px solid #888", borderRadius: 8 }}
                >
                  {c.grade}年
                </Link>
              ))}
          </div>
        </section>
      ))}
    </main>
  );
}
