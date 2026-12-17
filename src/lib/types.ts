export type Weekday = 1 | 2 | 3 | 4 | 5; // 1 = 月 ... 5 = 金
export type Term = "first" | "second";

export interface ClassInfo {
  id: string;
  departmentName: string;
  grade: number;
  fiscalYear: number;
}

export interface TimetableSlot {
  classId: string;
  term: Term;
  weekday: Weekday;
  period: number;
  subject: string;
  teacher?: string;
  room?: string;
  belongings?: string;
  createdAt?: string;
  updatedAt?: string;
}

/** 日付は YYYY-MM-DD、updatedAt は ISO 文字列。classId が null なら全校共通行事。 */
export interface ScheduleEvent {
  id: string;
  classId: string | null;
  startDate: string;
  endDate: string;
  title: string;
  kind: string;
  memo?: string;
  updatedAt: string;
  createdAt: string;
}
