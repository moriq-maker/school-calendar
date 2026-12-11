import { describe, expect, it } from "vitest";
import { deptClass, sortDepartments } from "./departments";

describe("sortDepartments", () => {
  it("orders by the school's list, unknown last", () => {
    expect(sortDepartments(["建築設計科", "なぞ科", "ITエンジニア科"])).toEqual(["ITエンジニア科", "建築設計科", "なぞ科"]);
  });
});

describe("ITスペシャリスト科", () => {
  it("sorts right after ITエンジニア科 and shares its color", () => {
    expect(sortDepartments(["情報システム科", "ITスペシャリスト科", "ITエンジニア科"])).toEqual(["ITエンジニア科", "ITスペシャリスト科", "情報システム科"]);
    expect(deptClass("ITスペシャリスト科")).toBe("dept-it");
  });
});

describe("deptClass", () => {
  it("returns a class per department and empty for unknown", () => {
    expect(deptClass("ITエンジニア科")).toBe("dept-it");
    expect(deptClass("なぞ科")).toBe("");
  });
});

import { compareClasses } from "./departments";

describe("compareClasses", () => {
  it("orders by department then grade", () => {
    const list = [
      { departmentName: "建築設計科", grade: 1 },
      { departmentName: "ITエンジニア科", grade: 2 },
      { departmentName: "ITエンジニア科", grade: 1 },
    ].sort(compareClasses);
    expect(list.map((c) => `${c.departmentName}${c.grade}`)).toEqual(["ITエンジニア科1", "ITエンジニア科2", "建築設計科1"]);
  });
});
