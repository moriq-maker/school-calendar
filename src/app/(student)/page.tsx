import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ClassPicker } from "@/components/ClassPicker";
import { getClass, listClasses } from "@/lib/data/classes";
import { REMEMBERED_CLASS_COOKIE, parseRememberedCookie } from "@/lib/rememberedClass";
import { fiscalYearOf } from "@/lib/term";
import { todayJst } from "@/lib/today";

export const dynamic = "force-dynamic";

export default async function Home() {
  const fiscalYear = fiscalYearOf(todayJst());
  // 前に選んだクラスがあれば、サーバー側でそのまま移動する（画面の読み込みを待たずに済む）
  const remembered = parseRememberedCookie((await cookies()).get(REMEMBERED_CLASS_COOKIE)?.value);
  if (remembered) {
    const cls = await getClass(remembered);
    if (cls && cls.fiscalYear === fiscalYear) redirect(`/c/${cls.id}`);
  }
  const classes = await listClasses(fiscalYear);
  return <ClassPicker classes={classes} autoRedirect />;
}
