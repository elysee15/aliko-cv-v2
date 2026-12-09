import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { Template } from "@aliko/validators/studio";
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
});
