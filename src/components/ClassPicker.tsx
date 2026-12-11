"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { deptClass, sortDepartments } from "@/lib/departments";
import { REMEMBERED_CLASS_KEY, resolveRememberedClass } from "@/lib/rememberedClass";
import { BrandBar } from "@/components/BrandBar";
import type { ClassInfo } from "@/lib/types";

export function ClassPicker({ classes, autoRedirect }: { classes: ClassInfo[]; autoRedirect: boolean }) {
  const router = useRouter();
  const [checking, setChecking] = useState(autoRedirect);

  useEffect(() => {
    if (!autoRedirect) return;
    const stored = localStorage.getItem(REMEMBERED_CLASS_KEY);
    const id = resolveRememberedClass(stored, classes);
    if (id) {
      router.replace(`/c/${id}`);
    } else {
      if (stored) localStorage.removeItem(REMEMBERED_CLASS_KEY);
      setChecking(false);
    }
  }, [autoRedirect, classes, router]);

  if (checking) return <main className="shell"><p className="picker-lead" style={{ paddingTop: 32 }}>読み込み中…</p></main>;

  const departments = sortDepartments([...new Set(classes.map((c) => c.departmentName))]);
  if (departments.length === 0) {
    return (
      <main className="shell">
        <div className="empty" style={{ marginTop: 32 }}>
          <strong>クラスがまだ登録されていません</strong>
          担任の先生か管理者に、登録を頼んでください。
        </div>
      </main>
    );
  }

  return (
    <>
    <BrandBar />
    <main className="shell">
      <h1 className="picker-title">自分のクラスを選ぶ</h1>
      <p className="picker-lead">選んだクラスは、この端末に覚えておきます。</p>
      <div className="picker-grid">
      {departments.map((name) => (
        <section key={name} className={`dept-card ${deptClass(name)}`}>
          <h2>{name}</h2>
          <div className="grades">
            {classes
              .filter((c) => c.departmentName === name)
              .sort((a, b) => a.grade - b.grade)
              .map((c) => (
                <Link key={c.id} href={`/c/${c.id}`} className="grade">
                  {c.grade}年
                </Link>
              ))}
          </div>
        </section>
      ))}
      </div>
    </main>
    </>
  );
}
