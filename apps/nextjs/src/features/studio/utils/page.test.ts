import { describe, expect, it } from "vitest";

import { entriesPast, limitEntries, orderEntries, pageCount } from "./page";

describe("pageCount", () => {
  it("counts at least one page and rounds up", () => {
    expect(pageCount(0, 100)).toBe(1);
    expect(pageCount(201, 100)).toBe(3);
  });

  it("tolerates 1px rounding", () => {
    expect(pageCount(200.5, 100)).toBe(2);
  });
});

describe("orderEntries", () => {
  it("puts ongoing entries first, then the most recent end date", () => {
    const items = [
      { endDate: "2018" },
      { endDate: "" },
      { endDate: "03/2021" },
    ];
    expect(orderEntries(items, "recent").map((i) => i.endDate)).toEqual([
      "",
      "03/2021",
      "2018",
    ]);
  });

  it("breaks end-date ties with the start date, month included", () => {
    const items = [
      { startDate: "01/2019", endDate: "2021" },
      { startDate: "06/2019", endDate: "2021" },
    ];
    expect(orderEntries(items, "recent").map((i) => i.startDate)).toEqual([
      "06/2019",
      "01/2019",
    ]);
  });

  it("treats « auj. » and « Aujourd’hui » as ongoing", () => {
    const items = [
      { endDate: "2020" },
      { endDate: "Aujourd’hui" },
      { endDate: "auj." },
    ];
    expect(orderEntries(items, "recent").map((i) => i.endDate)).toEqual([
      "Aujourd’hui",
      "auj.",
      "2020",
    ]);
  });

  it("keeps unparseable dates in CV order", () => {
    const items = [
      { name: "a", endDate: "bientôt" },
      { name: "b", endDate: "2019" },
      { name: "c", endDate: "un jour" },
    ];
    expect(orderEntries(items, "recent").map((i) => i.name)).toEqual([
      "b",
      "a",
      "c",
    ]);
  });

  it("returns a copy in CV order", () => {
    const items = [{ endDate: "2018" }, { endDate: "2021" }];
    const out = orderEntries(items, "cv");
    expect(out).toEqual(items);
    expect(out).not.toBe(items);
  });
});

describe("limitEntries", () => {
  it("cuts after max entries", () => {
    expect(limitEntries([1, 2, 3], { mode: "cut", max: 2 })).toEqual([1, 2]);
  });

  it("cut clamps to the entry count", () => {
    expect(limitEntries([1, 2, 3], { mode: "cut", max: 10 })).toEqual([
      1, 2, 3,
    ]);
  });

  it("keeps every entry otherwise", () => {
    expect(limitEntries([1, 2, 3], { mode: "shrink" })).toEqual([1, 2, 3]);
  });
});

describe("entriesPast", () => {
  it("counts entries whose bottom lies past the line", () => {
    expect(entriesPast([100, 200, 300], 250)).toBe(1);
    expect(entriesPast([100, 251], 250)).toBe(0);
  });
});
