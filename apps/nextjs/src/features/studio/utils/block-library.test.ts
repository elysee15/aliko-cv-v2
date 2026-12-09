import { describe, expect, it } from "vitest";

import type { Block, SavedBlock } from "@aliko/validators/studio";
import { REPEATER_DEFAULTS } from "@aliko/validators/studio";

import { categoriesOf, filterBlocks, isRobotFriendly } from "./block-library";

const text = (id: string, field: string, fontSize?: number): Block => ({
  id,
  type: "text",
  field,
  style: fontSize ? { fontSize } : {},
});
const header: Block = {
  id: "h",
  type: "container",
  style: {},
  children: [text("n", "basics.fullName"), text("e", "basics.email")],
};
const skills: Block = {
  id: "s",
  type: "repeater",
  collection: "skills",
  ...REPEATER_DEFAULTS,
  style: {},
  children: [text("k", "name")],
};
const columns: Block = {
  id: "c",
  type: "container",
  style: { direction: "row" },
  children: [text("a", "basics.fullName")],
};
const saved = (name: string, block: Block): SavedBlock => ({
  id: name,
  name,
  block,
  updatedAt: 0,
});

describe("categoriesOf", () => {
  it("déduit l'en-tête des champs basics.* et les sections des répéteurs", () => {
    expect([...categoriesOf(header)]).toEqual(["header"]);
    expect([...categoriesOf(skills)]).toEqual(["skills"]);
  });
});

describe("isRobotFriendly", () => {
  it("refuse les colonnes et le texte trop petit, ignore les règles du modèle entier", () => {
    expect(isRobotFriendly(header)).toBe(true);
    expect(isRobotFriendly(columns)).toBe(false);
    expect(isRobotFriendly(text("t", "basics.title", 6))).toBe(false);
  });
});

describe("filterBlocks", () => {
  const all = [
    saved("En-tête élégant", header),
    saved("Compétences", skills),
    saved("Deux colonnes", columns),
  ];

  it("cherche sans tenir compte des accents ni de la casse", () => {
    expect(
      filterBlocks(all, { query: "ENTETE", robots: false }).map((s) => s.name),
    ).toEqual([]);
    expect(
      filterBlocks(all, { query: "elegant", robots: false }).map((s) => s.name),
    ).toEqual(["En-tête élégant"]);
  });

  it("combine catégorie et filtre robots", () => {
    expect(
      filterBlocks(all, { query: "", category: "header", robots: true }).map(
        (s) => s.name,
      ),
    ).toEqual(["En-tête élégant"]);
  });
});
