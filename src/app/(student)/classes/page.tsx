import { ClassPicker } from "@/components/ClassPicker";
import { listClasses } from "@/lib/data/classes";
import { fiscalYearOf } from "@/lib/term";
import { todayJst } from "@/lib/today";

export const dynamic = "force-dynamic";

export default async function ChangeClass() {
  const classes = await listClasses(fiscalYearOf(todayJst()));
  return <ClassPicker classes={classes} autoRedirect={false} />;
}
