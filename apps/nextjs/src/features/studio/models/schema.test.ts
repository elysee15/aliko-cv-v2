import { describe, expect, it } from "vitest";

import {
  RepeaterOverflowSchema,
  ResumeSchema,
  TemplateSchema,
} from "@aliko/validators/studio";

describe("ResumeSchema", () => {
  it("accepts a minimal resume and fills empty collections", () => {
    const resume = ResumeSchema.parse({
      id: "main",
      basics: { fullName: "Awa Koné" },
    });
    expect(resume.basics.fullName).toBe("Awa Koné");
    expect(resume.experiences).toEqual([]);
    expect(resume.basics.email).toBe("");
  });

  it("rejects an imported file that is not a resume", () => {
    expect(ResumeSchema.safeParse({ hello: "world" }).success).toBe(false);
  });
});

describe("TemplateSchema", () => {
  it("accepts nested containers and repeaters", () => {
    const result = TemplateSchema.safeParse({
      id: "t1",
      name: "Sobre",
      status: "draft",
      updatedAt: 0,
      blocks: [
        {
          id: "c",
          type: "container",
          style: { direction: "row" },
          children: [
            {
              id: "r",
              type: "repeater",
              collection: "experiences",
              style: {},
              children: [{ id: "x", type: "text", field: "role", style: {} }],
            },
          ],
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects free text typed by hand", () => {
    const result = TemplateSchema.safeParse({
      id: "t1",
      name: "Sobre",
      status: "draft",
      updatedAt: 0,
      blocks: [{ id: "x", type: "text", content: "Bonjour", style: {} }],
    });
    expect(result.success).toBe(false);
  });

  it("parses a legacy template with defaults", () => {
    const t = TemplateSchema.parse({
      id: "t",
      name: "n",
      status: "draft",
      updatedAt: 0,
      blocks: [
        { type: "repeater", id: "r", collection: "experiences", children: [] },
      ],
    });
    expect(t.globals.pageSize).toBe("a4");
    const block = t.blocks[0];
    if (block?.type !== "repeater") throw new Error("repeater expected");
    expect(block.order).toBe("cv");
    expect(block.overflow).toEqual({ mode: "flow" });
    expect(block.hideEmpty).toBe(true);
  });

  it("rejects a cut overflow without a positive max", () => {
    expect(
      RepeaterOverflowSchema.safeParse({ mode: "cut", max: 0 }).success,
    ).toBe(false);
    expect(RepeaterOverflowSchema.safeParse({ mode: "cut", max: 3 }).success).toBe(
      true,
    );
  });
});
