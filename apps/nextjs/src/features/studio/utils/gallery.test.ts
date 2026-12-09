import { describe, expect, it } from "vitest";

import type { Block, Review } from "@aliko/validators/studio";
import {
  REPEATER_DEFAULTS,
  TemplateGlobalsSchema,
} from "@aliko/validators/studio";

import type { GalleryItem } from "./gallery";
import { BASE_TEMPLATES } from "../models/base-templates";
import { browseGallery, isFree, ratingStats } from "./gallery";

const globals = TemplateGlobalsSchema.parse({});
const name: Block = {
  id: "n",
  type: "text",
  field: "basics.fullName",
  style: {},
};
const columns: Block = {
  id: "c",
  type: "container",
  style: {},
  children: [name],
};

/** Le modèle de base « Classique » : lisible par les robots. */
const readable = BASE_TEMPLATES[0]?.blocks ?? [];

const item = (id: string, over: Partial<GalleryItem> = {}): GalleryItem => ({
  id,
  name: id,
  source: "community",
  authorId: "u1",
  authorName: "Awa",
  job: "tech",
  style: "sobre",
  publishedAt: 0,
  uses: 0,
  saves: 0,
  globals,
  blocks: readable,
  ...over,
});

const review = (templateId: string, rating: number): Review => ({
  id: `${templateId}:${rating}`,
  templateId,
  authorId: `r${rating}`,
  authorName: "R",
  rating,
  comment: "",
  createdAt: 0,
});

const ids = (items: GalleryItem[]) => items.map((i) => i.id);
const all = { robots: false, free: false };

describe("ratingStats", () => {
  it("averages ratings to one decimal and counts them", () => {
    expect(ratingStats([review("a", 4), review("a", 5)])).toEqual({
      average: 4.5,
      count: 2,
    });
  });

  it("has no average without reviews", () => {
    expect(ratingStats([])).toEqual({ average: null, count: 0 });
  });
});

describe("isFree", () => {
  it("is false as soon as a Pro block sits anywhere in the tree", () => {
    expect(isFree([name])).toBe(true);
    expect(
      isFree([
        {
          ...columns,
          ...REPEATER_DEFAULTS,
          type: "repeater",
          collection: "skills",
        },
      ]),
    ).toBe(true);
    expect(isFree([columns])).toBe(false);
  });
});

describe("browseGallery", () => {
  it("keeps only one source per tab and drops what I reported", () => {
    const items = [item("a", { source: "aliko" }), item("b"), item("c")];
    const base = { filters: all, sort: "recent" as const, reviews: [] };
    expect(
      ids(browseGallery(items, { ...base, tab: "aliko", hidden: new Set() })),
    ).toEqual(["a"]);
    expect(
      ids(
        browseGallery(items, {
          ...base,
          tab: "community",
          hidden: new Set(["c"]),
        }),
      ),
    ).toEqual(["b"]);
  });

  it("filters by job, style, free and robot readability", () => {
    const items = [
      item("design", { job: "design" }),
      item("pro", { blocks: [columns] }),
      // Ni sections, ni contact : bien sous le seuil des robots.
      item("unreadable", { blocks: [name] }),
      item("ok"),
    ];
    const run = (filters: Parameters<typeof browseGallery>[1]["filters"]) =>
      ids(
        browseGallery(items, {
          tab: "all",
          filters,
          sort: "recent",
          reviews: [],
          hidden: new Set(),
        }),
      );
    expect(run({ ...all, job: "design" })).toEqual(["design"]);
    expect(run({ ...all, free: true })).not.toContain("pro");
    expect(run({ ...all, robots: true })).toContain("ok");
    expect(run({ ...all, robots: true })).not.toContain("unreadable");
  });

  it("sorts by popularity, recency or rating, unrated last", () => {
    const items = [
      item("old", { publishedAt: 1, uses: 5 }),
      item("new", { publishedAt: 3, saves: 1 }),
      item("mid", { publishedAt: 2, uses: 1, saves: 1 }),
    ];
    const run = (
      sort: "popular" | "recent" | "rating",
      reviews: Review[] = [],
    ) =>
      ids(
        browseGallery(items, {
          tab: "all",
          filters: all,
          sort,
          reviews,
          hidden: new Set(),
        }),
      );
    expect(run("popular")).toEqual(["old", "mid", "new"]);
    expect(run("recent")).toEqual(["new", "mid", "old"]);
    expect(run("rating", [review("mid", 5), review("new", 3)])).toEqual([
      "mid",
      "new",
      "old",
    ]);
  });
});
