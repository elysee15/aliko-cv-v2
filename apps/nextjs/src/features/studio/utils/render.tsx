import type { CSSProperties, ReactNode } from "react";
import { Fragment } from "react";

import type {
  Block,
  BlockStyle,
  CollectionKey,
  FontKey,
  RepeaterBlock,
  Resume,
  Template,
  TemplateGlobals,
} from "@aliko/validators/studio";

import { COLLECTION_LABELS, itemFieldValue, resumeFieldValue } from "./fields";
import { limitEntries, orderEntries, PAGE, PAGE_PADDING } from "./page";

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
  /** Collections vides masquées à l'export (répéteur « si vide : masquer »). */
  hidden: Set<CollectionKey>;
  /** Dans une copie répétée (élément de rang > 0), à toute profondeur. */
  generated?: boolean;
}

const placeholder: CSSProperties = {
  border: "1px dashed var(--document-border)",
  color: "color-mix(in oklab, var(--document-foreground) 45%, var(--document))",
  fontSize: "8pt",
  padding: "4px 6px",
};

/** `entry` : rang de l'élément de répéteur dont ce bloc est un enfant direct. */
function renderBlock(
  block: Block,
  ctx: Ctx,
  item: Item | null,
  entry?: number,
): ReactNode {
  const style = blockCss(block, ctx.globals);
  const edit = ctx.mode === "edit";
  const common = {
    "data-block-id": block.id,
    "data-block-type": block.type,
    "data-entry": entry,
    // Les copies répétées ne se règlent pas une à une : le canevas les distingue.
    "data-generated": edit && ctx.generated ? "" : undefined,
    // Sur le canevas, un bloc se déplace en le glissant (géré par le canevas).
    draggable: edit || undefined,
    style,
  };

  switch (block.type) {
    case "text":
      return renderText(block.field, common, ctx, item);
    case "heading":
      if (!edit && ctx.hidden.has(block.collection)) return null;
      return (
        <div {...common} role="heading" aria-level={2}>
          {COLLECTION_LABELS[block.collection]}
        </div>
      );
    case "divider":
      return (
        <hr {...common} style={{ ...style, border: 0, borderTop: LINE }} />
      );
    case "container":
      if (block.children.length === 0 && edit)
        return (
          <div {...common} style={{ ...style, ...placeholder }}>
            Conteneur vide
          </div>
        );
      return <div {...common}>{renderList(block.children, ctx, item)}</div>;
    case "repeater":
      return renderRepeater(block, common, ctx);
  }
}

type Common = Record<string, unknown> & { style: CSSProperties };

function renderText(
  field: string,
  common: Common,
  ctx: Ctx,
  item: Item | null,
): ReactNode {
  const value = !field
    ? ""
    : item
      ? itemFieldValue(item.collection, item.value, field)
      : resumeFieldValue(ctx.resume, field);
  if (value)
    return (
      <div {...common} style={{ ...common.style, whiteSpace: "pre-line" }}>
        {value}
      </div>
    );
  if (ctx.mode !== "edit") return null;
  return (
    <div
      {...common}
      data-unbound={field ? undefined : ""}
      style={{ ...common.style, ...placeholder }}
    >
      {field ? "Champ vide dans ce CV" : "Champ à lier"}
    </div>
  );
}

function renderRepeater(
  block: RepeaterBlock,
  common: Common,
  ctx: Ctx,
): ReactNode {
  const edit = ctx.mode === "edit";
  const all = ctx.resume[block.collection] as Item["value"][];
  const label = COLLECTION_LABELS[block.collection];
  if (all.length === 0 && block.hideEmpty && !edit) return null;
  if (all.length === 0 || block.children.length === 0) {
    if (!edit) return null;
    const text =
      block.children.length === 0
        ? `Répéteur vide · ${label}`
        : `Aucun élément « ${label} » dans ce CV${block.hideEmpty ? " · masqué à l’export" : ""}`;
    return (
      <div {...common} style={{ ...common.style, ...placeholder }}>
        {text}
      </div>
    );
  }
  // « Réduire l'espacement » : tous les espacements du répéteur divisés par deux.
  const inner =
    block.overflow.mode === "shrink"
      ? {
          ...ctx,
          globals: { ...ctx.globals, spacing: ctx.globals.spacing * 0.5 },
        }
      : ctx;
  const items = limitEntries(orderEntries(all, block.order), block.overflow);
  return (
    <div
      {...common}
      style={blockCss(block, inner.globals)}
      data-repeater=""
      data-overflow-mode={edit ? block.overflow.mode : undefined}
    >
      {items.map((value, i) => (
        // Un élément du répéteur = un groupe ; ses enfants se répètent dedans.
        <div key={i} style={{ display: "contents" }}>
          {renderList(
            block.children,
            i > 0 ? { ...inner, generated: true } : inner,
            { collection: block.collection, value },
            i,
          )}
        </div>
      ))}
    </div>
  );
}

const renderList = (
  blocks: Block[],
  ctx: Ctx,
  item: Item | null,
  entry?: number,
) =>
  blocks.map((b) => (
    <Fragment key={b.id}>{renderBlock(b, ctx, item, entry)}</Fragment>
  ));

/** Collections dont un répéteur « si vide : masquer » n'a rien à montrer. */
function hiddenCollections(
  blocks: Block[],
  resume: Resume,
): Set<CollectionKey> {
  const hidden = new Set<CollectionKey>();
  const visit = (list: Block[]) => {
    for (const b of list) {
      if (
        b.type === "repeater" &&
        b.hideEmpty &&
        resume[b.collection].length === 0
      )
        hidden.add(b.collection);
      if ("children" in b) visit(b.children);
    }
  };
  visit(blocks);
  return hidden;
}

export function pageVars(globals: TemplateGlobals): CSSProperties {
  return {
    "--tpl-accent": globals.accent,
    "--tpl-heading-font": FONT_STACKS[globals.headingFont],
    "--tpl-body-font": FONT_STACKS[globals.bodyFont],
  } as CSSProperties;
}

/**
 * Le flux du CV, sans marges de page : le canevas le découpe en pages,
 * l'impression le pagine avec `@page { margin }`. Largeur = page − 2 marges.
 */
export function renderContent(
  template: Pick<Template, "blocks" | "globals">,
  resume: Resume,
  { mode }: { mode: RenderMode },
): ReactNode {
  const { globals, blocks } = template;
  const hidden = hiddenCollections(blocks, resume);
  return (
    <div
      className="tpl-content"
      style={{
        ...pageVars(globals),
        width: `calc(${PAGE[globals.pageSize].width} - 2 * ${PAGE_PADDING})`,
        color: "var(--document-foreground)",
        fontFamily: "var(--tpl-body-font)",
        fontSize: `${globals.baseSize}pt`,
        lineHeight: 1.4,
      }}
    >
      {renderList(blocks, { resume, globals, mode, hidden }, null)}
    </div>
  );
}

/** La page complète (vignettes). La hauteur est minimale : le débordement reste visible. */
export function renderTemplate(
  template: Pick<Template, "blocks" | "globals">,
  resume: Resume,
  options: { mode: RenderMode },
): ReactNode {
  const page = PAGE[template.globals.pageSize];
  return (
    <div
      className="tpl-page"
      style={{
        width: page.width,
        minHeight: page.height,
        padding: PAGE_PADDING,
        boxSizing: "border-box",
        background: "var(--document)",
      }}
    >
      {renderContent(template, resume, options)}
    </div>
  );
}
