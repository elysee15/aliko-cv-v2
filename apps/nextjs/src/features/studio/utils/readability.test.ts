import { describe, expect, it } from "vitest";

import type { Block, CollectionKey } from "@aliko/validators/studio";
import {
  REPEATER_DEFAULTS,
  TemplateGlobalsSchema,
} from "@aliko/validators/studio";

import { readabilityReport } from "./readability";

const globals = TemplateGlobalsSchema.parse({});
const text = (id: string, field: string): Block => ({
  id,
  type: "text",
  field,
  style: {},
});
const section = (collection: CollectionKey, field: string): Block[] => [
  { id: `h-${collection}`, type: "heading", collection, style: {} },
  {
    id: `r-${collection}`,
    type: "repeater",
    collection,
    ...REPEATER_DEFAULTS,
    style: {},
    children: [text(`t-${collection}`, field)],
  },
];
const complete: Block[] = [
  text("name", "basics.fullName"),
  text("email", "basics.email"),
  text("phone", "basics.phone"),
  ...section("experiences", "role"),
  ...section("education", "degree"),
  ...section("skills", "name"),
];

const ids = (blocks: Block[], g = globals) =>
  readabilityReport({ blocks, globals: g }).issues.map((i) => i.id);

describe("readabilityReport", () => {
  it("gives a complete single-column template full marks", () => {
    expect(readabilityReport({ blocks: complete, globals })).toEqual({
      score: 100,
      issues: [],
    });
  });

  it("takes points off for each missing core section", () => {
    const report = readabilityReport({
      blocks: complete.slice(0, 3),
      globals,
    });
    expect(report.issues.map((i) => [i.id, i.points])).toEqual([
      ["missing-experiences", 15],
      ["missing-education", 10],
      ["missing-skills", 5],
    ]);
    expect(report.score).toBe(70);
  });

  it("takes 10 points per identity field not shown outside a repeater", () => {
    const blocks: Block[] = [
      {
        id: "col",
        type: "container",
        style: {},
        children: [text("name", "basics.fullName")],
      },
      ...complete.slice(3),
    ];
    const report = readabilityReport({ blocks, globals });
    expect(report.issues.map((i) => [i.id, i.points])).toEqual([
      ["missing-basics.email", 10],
      ["missing-basics.phone", 10],
    ]);
    expect(report.score).toBe(80);
  });

  it("takes 10 points once when repeated sections lack their heading", () => {
    const blocks = complete.filter(
      (b) => b.id !== "h-skills" && b.id !== "h-education",
    );
    const report = readabilityReport({ blocks, globals });
    expect(report.issues).toHaveLength(1);
    expect(report.issues[0]).toMatchObject({
      id: "unlabelled-sections",
      points: 10,
    });
    expect(report.issues[0]?.detail).toContain("Formation, Compétences");
  });

  it("does not count a heading repeated inside its own repeater", () => {
    const blocks = complete.map(
      (b): Block =>
        b.id === "r-skills" && b.type === "repeater"
          ? {
              ...b,
              children: [
                {
                  id: "inner",
                  type: "heading",
                  collection: "skills",
                  style: {},
                },
                ...b.children,
              ],
            }
          : b,
    );
    expect(ids(blocks.filter((b) => b.id !== "h-skills"))).toEqual([
      "unlabelled-sections",
    ]);
  });

  it("takes 10 points when a row of columns holds text", () => {
    const row = (children: Block[]): Block => ({
      id: "row",
      type: "container",
      style: { direction: "row" },
      children,
    });
    expect(ids([row(complete.slice(0, 3)), ...complete.slice(3)])).toEqual([
      "multi-column",
    ]);
    const decorative = row([{ id: "d", type: "divider", style: {} }]);
    expect(ids([...complete, decorative])).toEqual([]);
  });

  it("takes 10 points once for text blocks bound to no field", () => {
    const report = readabilityReport({
      blocks: [...complete, text("a", ""), text("b", "")],
      globals,
    });
    expect(report.issues.map((i) => [i.id, i.points])).toEqual([
      ["unbound-text", 10],
    ]);
    expect(report.issues[0]?.detail).toContain("2 textes");
  });

  it("takes 5 points for body text under 9pt or any text under 8", () => {
    expect(ids(complete, { ...globals, baseSize: 8 })).toEqual(["small-text"]);
    const tiny: Block = {
      ...text("tiny", "basics.title"),
      style: { fontSize: 7 },
    };
    expect(ids([...complete, tiny])).toEqual(["small-text"]);
    expect(ids(complete, { ...globals, baseSize: 9 })).toEqual([]);
  });

  it("adds up every deduction, the same way each time", () => {
    const empty = {
      blocks: [text("x", "")],
      globals: { ...globals, baseSize: 7 },
    };
    // 30 (sections) + 30 (identity) + 10 (unbound) + 5 (small) = 75 lost.
    expect(readabilityReport(empty).score).toBe(25);
    expect(readabilityReport(empty)).toEqual(readabilityReport(empty));
  });
});
