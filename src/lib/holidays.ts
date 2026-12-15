/** 日本の祝日（振替休日・国民の休日を含む）。対象は 1980〜2099年。 */

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

/** 第 n 月曜日の日付（1〜31）。 */
function nthMonday(year: number, month: number, n: number): number {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return 1 + ((8 - first) % 7) + (n - 1) * 7;
}
const springEquinox = (y: number) => Math.floor(20.8431 + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4));
const autumnEquinox = (y: number) => Math.floor(23.2488 + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4));

const cache = new Map<number, Map<string, string>>();

/** その年の祝日。キーは YYYY-MM-DD、値は名称。 */
export function holidaysOf(year: number): Map<string, string> {
  const hit = cache.get(year);
  if (hit) return hit;
  const h = new Map<string, string>();
  const add = (m: number, d: number, name: string) => h.set(ymd(year, m, d), name);
  add(1, 1, "元日");
  add(1, nthMonday(year, 1, 2), "成人の日");
  add(2, 11, "建国記念の日");
  if (year >= 2020) add(2, 23, "天皇誕生日");
  add(3, springEquinox(year), "春分の日");
  add(4, 29, "昭和の日");
  add(5, 3, "憲法記念日");
  add(5, 4, "みどりの日");
  add(5, 5, "こどもの日");
  add(7, nthMonday(year, 7, 3), "海の日");
  add(8, 11, "山の日");
  add(9, nthMonday(year, 9, 3), "敬老の日");
  add(9, autumnEquinox(year), "秋分の日");
  add(10, nthMonday(year, 10, 2), "スポーツの日");
  add(11, 3, "文化の日");
  add(11, 23, "勤労感謝の日");

  const dow = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
  const next = (date: string) => {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  };
  // 日曜に当たる祝日は、次の祝日でない日を振替休日にする
  for (const date of [...h.keys()]) {
    if (dow(date) === 0) {
      let t = next(date);
      while (h.has(t)) t = next(t);
      h.set(t, "振替休日");
    }
  }
  // 前後を祝日にはさまれた平日は国民の休日（敬老の日と秋分の日の間など）
  for (const date of [...h.keys()]) {
    const mid = next(date);
    if (!h.has(mid) && h.has(next(mid)) && dow(mid) !== 0) h.set(mid, "国民の休日");
  }
  cache.set(year, h);
  return h;
}

/** 祝日ならその名称、そうでなければ null。date は YYYY-MM-DD。 */
export function holidayName(date: string): string | null {
  return holidaysOf(Number(date.slice(0, 4))).get(date) ?? null;
}
