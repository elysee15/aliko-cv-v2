import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { RepeaterBlock, Template } from "@aliko/validators/studio";
import { ResumeSchema, TemplateSchema } from "@aliko/validators/studio";

import { renderTemplate } from "./render";

const resume = ResumeSchema.parse({
  id: "main",
  basics: { fullName: "Awa Koné" },
  experiences: [
    { role: "Analyste", company: "Orange", startDate: "2020" },
    { role: "Cheffe de projet", company: "MTN", startDate: "2022" },
  ],
});

const template: Template = TemplateSchema.parse({
  id: "t",
  name: "Test",
  status: "draft",
  updatedAt: 0,
  globals: { accent: "#aa0000" },
  blocks: [
    { id: "name", type: "text", field: "basics.fullName" },
    { id: "loose", type: "text", field: "" },
    { id: "h", type: "heading", collection: "experiences" },
    {
      id: "rep",
      type: "repeater",
      collection: "experiences",
      children: [{ id: "role", type: "text", field: "role" }],
    },
  ],
});

const html = (mode: "edit" | "print") =>
  renderToStaticMarkup(renderTemplate(template, resume, { mode }));

describe("renderTemplate", () => {
  it("shows bound values and repeats a section once per item", () => {
    const out = html("print");
    expect(out).toContain("Awa Koné");
    expect(out).toContain("Analyste");
    expect(out).toContain("Cheffe de projet");
    expect(out.match(/data-block-id="role"/g)).toHaveLength(2);
  });

  it("follows the resume when the number of items changes", () => {
    const shorter = { ...resume, experiences: resume.experiences.slice(0, 1) };
    const out = renderToStaticMarkup(
      renderTemplate(template, shorter, { mode: "print" }),
    );
    expect(out.match(/data-block-id="role"/g)).toHaveLength(1);
  });

  it("titles a section with its collection label", () => {
    expect(html("print")).toContain("Expérience professionnelle");
  });

  it("exposes global styles to every block", () => {
    expect(html("print")).toContain("--tpl-accent:#aa0000");
  });

  it("marks unbound text in the editor and prints nothing for it", () => {
    expect(html("edit")).toContain("Champ à lier");
    expect(html("print")).not.toContain("Champ à lier");
  });

  it("sorts entries most recent first", () => {
    const recent = withRepeater({ order: "recent" });
    const out = renderToStaticMarkup(
      renderTemplate(recent, resume, { mode: "print" }),
    );
    expect(out.indexOf("Cheffe de projet")).toBeLessThan(
      out.indexOf("Analyste"),
    );
  });

  it("cuts after max entries", () => {
    const cut = withRepeater({ overflow: { mode: "cut", max: 1 } });
    const out = renderToStaticMarkup(
      renderTemplate(cut, resume, { mode: "print" }),
    );
    expect(out.match(/data-block-id="role"/g)).toHaveLength(1);
  });

  it("hides an empty section and its heading in print", () => {
    const empty = { ...resume, experiences: [] };
    const out = renderToStaticMarkup(
      renderTemplate(template, empty, { mode: "print" }),
    );
    expect(out).not.toContain("Expérience professionnelle");
    expect(out).not.toContain('data-block-id="rep"');
  });

  it("keeps the empty placeholder in the editor", () => {
    const empty = { ...resume, experiences: [] };
    const out = renderToStaticMarkup(
      renderTemplate(template, empty, { mode: "edit" }),
    );
    expect(out).toContain('data-block-id="rep"');
    expect(out).toContain("masqué à l’export");
    expect(out).toContain("Expérience professionnelle");
  });

  it("uses US Letter size", () => {
    const letter = {
      ...template,
      globals: { ...template.globals, pageSize: "letter" as const },
    };
    const out = renderToStaticMarkup(
      renderTemplate(letter, resume, { mode: "print" }),
    );
    expect(out).toContain("min-height:279.4mm");
    expect(out).toContain("width:215.9mm");
  });

  it("marks generated entries in the editor only", () => {
    expect(html("edit").match(/data-generated/g)).toHaveLength(1);
    expect(html("print")).not.toContain("data-generated");
    expect(html("print")).toContain('data-entry="1"');
  });

  it("marks nested blocks of repeated entries as generated", () => {
    const nested = withRepeater({
      children: [
        {
          id: "box",
          type: "container",
          style: {},
          children: [{ id: "deep", type: "text", field: "role", style: {} }],
        },
      ],
    });
    const out = renderToStaticMarkup(
      renderTemplate(nested, resume, { mode: "edit" }),
    );
    expect(
      out.match(
        /data-generated=""[^>]*data-block-id="deep"|data-block-id="deep"[^>]*data-generated/g,
      ),
    ).toHaveLength(1);
  });
});

function withRepeater(patch: Partial<RepeaterBlock>): Template {
  return {
    ...template,
    blocks: template.blocks.map((b) =>
      b.type === "repeater" ? { ...b, ...patch } : b,
    ),
  };
}
