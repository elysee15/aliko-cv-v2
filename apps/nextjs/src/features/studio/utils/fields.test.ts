import { describe, expect, it } from "vitest";

import type { Block } from "@aliko/validators/studio";
import { REPEATER_DEFAULTS } from "@aliko/validators/studio";

import { bindingIssues, blockName, fieldsFor, itemFieldValue } from "./fields";

const blocks: Block[] = [
  { id: "name", type: "text", field: "basics.fullName", style: {} },
  { id: "loose", type: "text", field: "", style: {} },
  {
    id: "rep",
    type: "repeater",
    collection: "experiences",
    ...REPEATER_DEFAULTS,
    style: {},
    children: [
      { id: "role", type: "text", field: "role", style: {} },
      { id: "wrong", type: "text", field: "basics.email", style: {} },
    ],
  },
];

describe("field bindings", () => {
  it("offers resume fields at top level and item fields inside a repeater", () => {
    expect(fieldsFor(blocks, "loose").map((f) => f.key)).toContain(
      "basics.fullName",
    );
    const inRepeater = fieldsFor(blocks, "role").map((f) => f.key);
    expect(inRepeater).toContain("company");
    expect(inRepeater).not.toContain("basics.fullName");
  });

  it("flags unbound text and fields that do not exist in their context", () => {
    expect(bindingIssues(blocks).map((i) => i.blockId)).toEqual([
      "loose",
      "wrong",
    ]);
  });

  it("composes the period of an item", () => {
    expect(
      itemFieldValue(
        "experiences",
        { startDate: "2021", endDate: "" },
        "period",
      ),
    ).toBe("2021 – aujourd’hui");
    expect(
      itemFieldValue(
        "education",
        { startDate: "2015", endDate: "2018" },
        "period",
      ),
    ).toBe("2015 – 2018");
  });

  it("names a block after what it shows", () => {
    const [name, loose, rep] = blocks as [Block, Block, Block];
    expect(blockName(rep)).toBe("Expérience professionnelle");
    expect(blockName(name)).toBe("Nom complet");
    expect(blockName(loose)).toBe("Texte");
    expect(blockName({ id: "d", type: "divider", style: {} })).toBe(
      "Séparateur",
    );
  });
});
