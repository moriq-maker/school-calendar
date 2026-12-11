import { describe, expect, it } from "vitest";
import type { ClassInfo } from "../types";
import { guessClassId } from "./match";

const c = (id: string, departmentName: string, grade: number): ClassInfo => ({ id, departmentName, grade, fiscalYear: 2026 });
const classes = [c("a", "ITエンジニア科", 3), c("b", "ITエンジニア科", 2), c("c", "情報システム科", 2)];

describe("guessClassId", () => {
  it("学科名と学年が合えば推測できる", () => {
    expect(guessClassId("情報システム科 2年A組", classes)).toBe("c");
    expect(guessClassId("ITエンジニア科 3年", classes)).toBe("a");
  });
  it("学科名が違えば null（名前が変わっている場合など）", () => {
    expect(guessClassId("ITスペシャリスト科 3年A組", classes)).toBeNull();
  });
  it("3A3B のような表記だけでは決めない", () => {
    expect(guessClassId("3A3B", classes)).toBeNull();
  });
  it("空なら null", () => {
    expect(guessClassId("", classes)).toBeNull();
  });
});
