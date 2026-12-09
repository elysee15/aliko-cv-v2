import { describe, expect, it } from "vitest";

import type { Block } from "@aliko/validators/studio";

import { dropZone, planDrop } from "./drop";

const t = (id: string): Block => ({ id, type: "text", field: "", style: {} });

const tree = (): Block[] => [
  t("a"),
  { id: "c", type: "container", style: {}, children: [t("b"), t("d")] },
  t("e"),
];

describe("planDrop", () => {
  it("appends a new block at the end of the page when dropped on no block", () => {
    expect(planDrop(tree(), null, null, "after")).toEqual({
      parentId: null,
      index: 3,
    });
  });

  it("places a new block before or after the target, in the target's parent", () => {
    expect(planDrop(tree(), null, "d", "before")).toEqual({
      parentId: "c",
      index: 1,
    });
    expect(planDrop(tree(), null, "a", "after")).toEqual({
      parentId: null,
      index: 1,
    });
  });

  it("drops inside a container at the end of its children", () => {
    expect(planDrop(tree(), null, "c", "inside")).toEqual({
      parentId: "c",
      index: 2,
    });
  });

  it("reads the index after the moved block is taken out", () => {
    // a quitte la racine : e passe de 2 à 1, « après e » vaut 2.
    expect(planDrop(tree(), "a", "e", "after")).toEqual({
      parentId: null,
      index: 2,
    });
  });

  it("refuses to drop a block on itself or into its own descendants", () => {
    expect(planDrop(tree(), "c", "c", "inside")).toBeNull();
    expect(planDrop(tree(), "c", "b", "before")).toBeNull();
  });
});

describe("dropZone", () => {
  const box = { left: 0, top: 100, width: 200, height: 40 };

  it("splits a leaf block in two halves along the parent's axis", () => {
    expect(dropZone(box, 10, 105, { parent: false, row: false })).toBe(
      "before",
    );
    expect(dropZone(box, 10, 135, { parent: false, row: false })).toBe("after");
    expect(dropZone(box, 150, 105, { parent: false, row: true })).toBe("after");
  });

  it("keeps the middle of a parent block for dropping inside", () => {
    expect(dropZone(box, 10, 102, { parent: true, row: false })).toBe("before");
    expect(dropZone(box, 10, 120, { parent: true, row: false })).toBe("inside");
    expect(dropZone(box, 10, 138, { parent: true, row: false })).toBe("after");
  });
});
