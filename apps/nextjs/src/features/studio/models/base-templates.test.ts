import { describe, expect, it } from "vitest";

import type { Block } from "@aliko/validators/studio";

import { bindingIssues } from "../utils/fields";
import { BASE_TEMPLATES, findBaseTemplate } from "./base-templates";

const ids = (blocks: Block[]): string[] =>
  blocks.flatMap((b) => [b.id, ...("children" in b ? ids(b.children) : [])]);

describe("BASE_TEMPLATES", () => {
  it("ships three templates with unique block ids and every text bound", () => {
    expect(BASE_TEMPLATES).toHaveLength(3);
    for (const t of BASE_TEMPLATES) {
      const all = ids(t.blocks);
      expect(new Set(all).size).toBe(all.length);
      expect(bindingIssues(t.blocks)).toEqual([]);
    }
  });

  it("finds a base template by id only", () => {
    expect(findBaseTemplate("base-classique")?.name).toBe("Classique");
    expect(findBaseTemplate("nope")).toBeUndefined();
  });
});
