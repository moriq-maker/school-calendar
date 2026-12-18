import { describe, expect, it } from "vitest";
import { findSyllabus } from "./syllabusMatch";

const rows = [{ id: "a", subject: "クラウド概論" }, { id: "b", subject: "ＩＴ基礎 1" }];
describe("findSyllabus", () => {
  it("同じ科目名を見つける", () => expect(findSyllabus("クラウド概論", rows)?.id).toBe("a"));
  it("全角半角・空白の違いは無視する", () => expect(findSyllabus("IT基礎1", rows)?.id).toBe("b"));
  it("ないときは undefined", () => expect(findSyllabus("数学", rows)).toBeUndefined());
  it("空の科目名は一致させない", () => expect(findSyllabus("  ", rows)).toBeUndefined());
});
