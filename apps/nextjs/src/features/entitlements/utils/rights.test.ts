import { describe, expect, it } from "vitest";

import { canCreate, canUseTier } from "./rights";

describe("canCreate", () => {
  it("caps free users at one personal template", () => {
    expect(canCreate("free", "template.create", 0)).toBe(true);
    expect(canCreate("free", "template.create", 1)).toBe(false);
  });

  it("never caps pro users", () => {
    expect(canCreate("pro", "template.create", 999)).toBe(true);
  });
});

describe("canUseTier", () => {
  it("lets everyone use free blocks and only pro use pro blocks", () => {
    expect(canUseTier("free", "free")).toBe(true);
    expect(canUseTier("free", "pro")).toBe(false);
    expect(canUseTier("pro", "pro")).toBe(true);
  });
});
