import { describe, expect, it } from "vitest";
import { validateNewPassword } from "./passwordInput";

describe("validateNewPassword", () => {
  it("条件を満たせば null", () => {
    expect(validateNewPassword("oldoldold", "newnewnew1", "newnewnew1")).toBeNull();
  });
  it("8文字未満は不可", () => {
    expect(validateNewPassword("oldoldold", "short", "short")).toMatch(/8文字以上/);
  });
  it("確認と一致しないと不可", () => {
    expect(validateNewPassword("oldoldold", "newnewnew1", "newnewnew2")).toMatch(/一致しません/);
  });
  it("今のパスワードと同じは不可", () => {
    expect(validateNewPassword("samesame1", "samesame1", "samesame1")).toMatch(/同じ/);
  });
});
