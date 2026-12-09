import { describe, expect, it } from "vitest";

import type { Block } from "@aliko/validators/studio";

import {
  cloneBlock,
  findBlock,
  findParent,
  insertBlock,
  moveBlock,
  removeBlock,
  updateBlock,
} from "./tree";

const t = (id: string, field = ""): Block => ({
  id,
  type: "text",
  field,
  style: {},
});

const tree = (): Block[] => [
  t("a"),
  {
    id: "c",
    type: "container",
    style: {},
    children: [t("b"), t("d")],
  },
];

const ids = (blocks: Block[]): unknown =>
  blocks.map((b) => ("children" in b ? { [b.id]: ids(b.children) } : b.id));

describe("block tree", () => {
  it("inserts at root and inside a container", () => {
    let blocks = insertBlock(tree(), null, 0, t("x"));
    blocks = insertBlock(blocks, "c", 1, t("y"));
    expect(ids(blocks)).toEqual(["x", "a", { c: ["b", "y", "d"] }]);
  });

  it("removes a nested block without touching the original", () => {
    const original = tree();
    const blocks = removeBlock(original, "b");
    expect(ids(blocks)).toEqual(["a", { c: ["d"] }]);
    expect(ids(original)).toEqual(["a", { c: ["b", "d"] }]);
  });

  it("patches a nested block", () => {
    const blocks = updateBlock(tree(), "d", { field: "basics.fullName" });
    expect(findBlock(blocks, "d")).toMatchObject({ field: "basics.fullName" });
  });

  it("moves a block into another parent", () => {
    const blocks = moveBlock(tree(), "a", "c", 2);
    expect(ids(blocks)).toEqual([{ c: ["b", "d", "a"] }]);
  });

  it("reorders siblings", () => {
    const blocks = moveBlock(tree(), "d", "c", 0);
    expect(ids(blocks)).toEqual(["a", { c: ["d", "b"] }]);
  });

  it("refuses to move a container inside itself", () => {
    const blocks = tree();
    expect(moveBlock(blocks, "c", "c", 0)).toBe(blocks);
  });

  it("finds the parent of a nested block", () => {
    expect(findParent(tree(), "b")?.id).toBe("c");
    expect(findParent(tree(), "a")).toBeNull();
  });
});

describe("cloneBlock", () => {
  it("copies a block tree with fresh ids everywhere, content untouched", () => {
    const source = tree()[1];
    if (!source) throw new Error("fixture");
    const copy = cloneBlock(source);
    const ids = (b: Block): string[] => [
      b.id,
      ...("children" in b ? b.children.flatMap(ids) : []),
    ];
    expect(ids(copy)).toHaveLength(3);
    expect(new Set([...ids(copy), ...ids(source)]).size).toBe(6);
    const strip = (b: Block): unknown =>
      "children" in b
        ? { ...b, id: "", children: b.children.map(strip) }
        : { ...b, id: "" };
    expect(strip(copy)).toEqual(strip(source));
  });
});
