import { describe, expect, it } from "vitest";
import { resolveRememberedClass } from "./rememberedClass";
import type { ClassInfo } from "./types";

const classes: ClassInfo[] = [
  { id: "a", departmentName: "ITエンジニア科", grade: 1, fiscalYear: 2026 },
];

describe("resolveRememberedClass", () => {
  it("returns the id when it is in the list", () => {
    expect(resolveRememberedClass("a", classes)).toBe("a");
  });
  it("returns null for an id that no longer exists", () => {
    expect(resolveRememberedClass("gone", classes)).toBeNull();
  });
  it("returns null when nothing is stored", () => {
    expect(resolveRememberedClass(null, classes)).toBeNull();
  });
});

import { parseRememberedCookie } from "./rememberedClass";
describe("parseRememberedCookie", () => {
  it("UUIDの形ならそのまま返す", () => {
    expect(parseRememberedCookie("819f57b8-2c7c-4dac-9453-46f8079b46af")).toBe("819f57b8-2c7c-4dac-9453-46f8079b46af");
  });
  it("UUIDでない値・空は null", () => {
    expect(parseRememberedCookie("x'; drop")).toBeNull();
    expect(parseRememberedCookie(undefined)).toBeNull();
    expect(parseRememberedCookie("")).toBeNull();
  });
});
