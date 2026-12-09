import { describe, expect, it } from "vitest";

import type { Block } from "@aliko/validators/studio";

import { bindingIssues } from "../utils/fields";
import { isFree } from "../utils/gallery";
import { readabilityReport } from "../utils/readability";
import {
  EXAMPLE_BLOCKS,
  EXAMPLE_COMMUNITY,
  findExampleTemplate,
} from "./examples";

const ids = (blocks: Block[]): string[] =>
  blocks.flatMap((b) => [b.id, ...("children" in b ? ids(b.children) : [])]);

describe("EXAMPLE_COMMUNITY", () => {
  it("ships community templates by fictional authors, every text bound", () => {
    expect(EXAMPLE_COMMUNITY.length).toBeGreaterThanOrEqual(3);
    expect(new Set(EXAMPLE_COMMUNITY.map((t) => t.id)).size).toBe(
      EXAMPLE_COMMUNITY.length,
    );
    for (const t of EXAMPLE_COMMUNITY) {
      expect(t.authorId).not.toBe("aliko");
      expect(t.authorName).toMatch(/\(exemple\)$/);
      expect([t.uses, t.saves]).toEqual([0, 0]);
      const all = ids(t.blocks);
      expect(new Set(all).size).toBe(all.length);
      expect(bindingIssues(t.blocks)).toEqual([]);
    }
  });

  it("has at least one template that passes the robots filter", () => {
    const scores = EXAMPLE_COMMUNITY.map((t) => readabilityReport(t).score);
    expect(scores.some((s) => s >= 80)).toBe(true);
  });

  it("has free templates, usable without Pro", () => {
    expect(EXAMPLE_COMMUNITY.some((t) => isFree(t.blocks))).toBe(true);
  });

  it("finds an example template by id only", () => {
    const first = EXAMPLE_COMMUNITY[0];
    expect(first && findExampleTemplate(first.id)).toBe(first);
    expect(findExampleTemplate("nope")).toBeUndefined();
  });
});

describe("EXAMPLE_BLOCKS", () => {
  it("ships shared blocks with unique ids, every text bound", () => {
    expect(EXAMPLE_BLOCKS.length).toBeGreaterThanOrEqual(3);
    const all = EXAMPLE_BLOCKS.flatMap((s) => [s.id, ...ids([s.block])]);
    expect(new Set(all).size).toBe(all.length);
    for (const s of EXAMPLE_BLOCKS) {
      expect(s.sharedAt).toBeDefined();
      expect(bindingIssues([s.block])).toEqual([]);
    }
  });

  it("is mostly free, usable without Pro", () => {
    const free = EXAMPLE_BLOCKS.filter((s) => isFree([s.block]));
    expect(free.length).toBeGreaterThan(EXAMPLE_BLOCKS.length / 2);
  });
});
