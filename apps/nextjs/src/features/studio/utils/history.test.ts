import { describe, expect, it } from "vitest";

import { commit, createHistory, redo, undo } from "./history";

describe("history", () => {
  it("undoes then redoes a change", () => {
    let h = commit(createHistory("a"), "b");
    h = undo(h);
    expect(h.present).toBe("a");
    h = redo(h);
    expect(h.present).toBe("b");
  });

  it("drops the redo branch on a new change", () => {
    let h = commit(commit(createHistory("a"), "b"), "c");
    h = commit(undo(h), "d");
    expect(redo(h)).toBe(h);
    expect(undo(h).present).toBe("b");
  });

  it("is a no-op at both ends", () => {
    const h = createHistory("a");
    expect(undo(h)).toBe(h);
    expect(redo(h)).toBe(h);
  });

  it("keeps at most `limit` past states", () => {
    let h = createHistory(0);
    for (let i = 1; i <= 5; i++) h = commit(h, i, 3);
    expect(h.past).toEqual([2, 3, 4]);
  });
});
