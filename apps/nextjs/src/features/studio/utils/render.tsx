import type { CSSProperties, ReactNode } from "react";
import { Fragment } from "react";

import type {
  Block,
  BlockStyle,
  CollectionKey,
  FontKey,
  Resume,
  Template,
  TemplateGlobals,
} from "@aliko/validators/studio";

import { COLLECTION_LABELS, itemFieldValue, resumeFieldValue } from "./fields";

/**
 * Rendu unique du modèle : canevas, aperçu et impression appellent cette
 * fonction, d'où « PDF identique à l'écran ». Pure : aucun état, aucun DOM.
 */

export type RenderMode = "edit" | "print";

const FONT_STACKS: Record<FontKey, string> = {
  jakarta: "var(--font-plus-jakarta), 'Plus Jakarta Sans', sans-serif",
};

export const FONT_LABELS: Record<FontKey, string> = {
  jakarta: "Plus Jakarta Sans",
};

export const A4 = { width: "210mm", height: "297mm", padding: "14mm" };

const DEFAULTS: Record<Block["type"], BlockStyle> = {
  text: {},
  heading: {
    font: "heading",
    fontWeight: "700",
    uppercase: true,
    color: "accent",
    border: "bottom",
    paddingY: 2,
    marginBottom: 6,
  },
  divider: { marginBottom: 8 },
  container: { direction: "column", gap: 8 },
  repeater: { direction: "column", gap: 8 },
};

const COLORS = {
  text: "var(--document-foreground)",
  muted: "color-mix(in oklab, var(--document-foreground) 62%, var(--document))",
  accent: "var(--tpl-accent)",
};
const BACKGROUNDS = {
  none: undefined,
  muted: "color-mix(in oklab, var(--document-foreground) 5%, var(--document))",
  accent: "color-mix(in oklab, var(--tpl-accent) 10%, var(--document))",
};
const WIDTHS = {
  auto: undefined,
  full: "100%",
  "1/3": "33.333%",
  "1/2": "50%",
  "2/3": "66.667%",
};
const JUSTIFY = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  between: "space-between",
};
const ALIGN = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  stretch: "stretch",
};

const LINE = "1px solid var(--document-border)";

export function blockCss(
  block: Block,
  globals: TemplateGlobals,
): CSSProperties {
  const s = { ...DEFAULTS[block.type], ...block.style };
  const sp = (v: number | undefined) =>
    v === undefined ? undefined : `${v * globals.spacing}px`;
  const isBox = block.type === "container" || block.type === "repeater";
  return {
    ...(isBox && {
      display: "flex",
      flexDirection: s.direction,
      flexWrap: s.wrap ? "wrap" : undefined,
      alignItems: s.align && ALIGN[s.align],
      justifyContent: s.justify && JUSTIFY[s.justify],
      gap: sp(s.gap),
    }),
    padding:
      s.paddingX !== undefined || s.paddingY !== undefined
        ? `${sp(s.paddingY ?? 0)} ${sp(s.paddingX ?? 0)}`
        : undefined,
    marginBottom: sp(s.marginBottom),
    width: s.width && WIDTHS[s.width],
    minWidth: 0,
    fontFamily: s.font && `var(--tpl-${s.font}-font)`,
    fontSize: s.fontSize === undefined ? undefined : `${s.fontSize}pt`,
    fontWeight: s.fontWeight,
    fontStyle: s.italic ? "italic" : undefined,
    textTransform: s.uppercase ? "uppercase" : undefined,
    letterSpacing: s.uppercase ? "0.06em" : undefined,
    textAlign: s.textAlign,
    color: s.color && COLORS[s.color],
    background: s.background && BACKGROUNDS[s.background],
    borderBottom: s.border === "bottom" ? LINE : undefined,
    borderTop: s.border === "top" ? LINE : undefined,
    borderLeft: s.border === "left" ? LINE : undefined,
    border: s.border === "all" ? LINE : undefined,
  };
}

interface Item {
  collection: CollectionKey;
  value: Record<string, string | undefined>;
}

interface Ctx {
  resume: Resume;
  globals: TemplateGlobals;
  mode: RenderMode;
}

const placeholder: CSSProperties = {
  border: "1px dashed var(--document-border)",
  color: "color-mix(in oklab, var(--document-foreground) 45%, var(--document))",
  fontSize: "8pt",
  padding: "4px 6px",
};

function renderBlock(block: Block, ctx: Ctx, item: Item | null): ReactNode {
  const style = blockCss(block, ctx.globals);
  const edit = ctx.mode === "edit";
  const common = {
    "data-block-id": block.id,
    "data-block-type": block.type,
    // Sur le canevas, un bloc se déplace en le glissant (géré par le canevas).
    draggable: edit || undefined,
    style,
  };

  switch (block.type) {
    case "text": {
      const value = !block.field
        ? ""
        : item
          ? itemFieldValue(item.collection, item.value, block.field)
          : resumeFieldValue(ctx.resume, block.field);
      if (value)
        return (
          <div {...common} style={{ ...style, whiteSpace: "pre-line" }}>
            {value}
          </div>
        );
      if (!edit) return null;
      return (
        <div
          {...common}
          data-unbound={block.field ? undefined : ""}
          style={{ ...style, ...placeholder }}
        >
          {block.field ? "Champ vide dans ce CV" : "Champ à lier"}
        </div>
      );
    }
    case "heading":
      return (
        <div {...common} role="heading" aria-level={2}>
          {COLLECTION_LABELS[block.collection]}
        </div>
      );
    case "divider":
      return (
        <hr {...common} style={{ ...style, border: 0, borderTop: LINE }} />
      );
    case "container": {
      const children = renderList(block.children, ctx, item);
      if (block.children.length === 0 && edit)
        return (
          <div {...common} style={{ ...style, ...placeholder }}>
            Conteneur vide
          </div>
        );
      return <div {...common}>{children}</div>;
    }
    case "repeater": {
      const items = ctx.resume[block.collection] as Item["value"][];
      if ((items.length === 0 || block.children.length === 0) && edit)
        return (
          <div {...common} style={{ ...style, ...placeholder }}>
            {block.children.length === 0
              ? `Répéteur vide · ${COLLECTION_LABELS[block.collection]}`
              : `Aucun élément « ${COLLECTION_LABELS[block.collection]} » dans ce CV`}
          </div>
        );
      return (
        <div {...common}>
          {items.map((value, i) => {
            const it = { collection: block.collection, value };
            // Un élément du répéteur = un groupe ; ses enfants se répètent dedans.
            return (
              <div key={i} style={{ display: "contents" }}>
                {renderList(block.children, ctx, it)}
              </div>
            );
          })}
        </div>
      );
    }
  }
}

const renderList = (blocks: Block[], ctx: Ctx, item: Item | null) =>
  blocks.map((b) => (
    <Fragment key={b.id}>{renderBlock(b, ctx, item)}</Fragment>
  ));

export function pageVars(globals: TemplateGlobals): CSSProperties {
  return {
    "--tpl-accent": globals.accent,
    "--tpl-heading-font": FONT_STACKS[globals.headingFont],
    "--tpl-body-font": FONT_STACKS[globals.bodyFont],
  } as CSSProperties;
}

/** La page A4 complète. La hauteur est minimale : le débordement reste visible. */
export function renderTemplate(
  template: Pick<Template, "blocks" | "globals">,
  resume: Resume,
  { mode }: { mode: RenderMode },
): ReactNode {
  const { globals } = template;
  return (
    <div
      className="tpl-page"
      style={{
        ...pageVars(globals),
        width: A4.width,
        minHeight: A4.height,
        padding: A4.padding,
        boxSizing: "border-box",
        background: "var(--document)",
        color: "var(--document-foreground)",
        fontFamily: "var(--tpl-body-font)",
        fontSize: `${globals.baseSize}pt`,
        lineHeight: 1.4,
      }}
    >
      {renderList(template.blocks, { resume, globals, mode }, null)}
    </div>
  );
}
