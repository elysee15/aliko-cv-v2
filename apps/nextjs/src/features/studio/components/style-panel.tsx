"use client";

import { BookmarkPlus, Trash2 } from "lucide-react";

import type {
  Block,
  BlockStyle,
  Resume,
  TemplateGlobals,
} from "@aliko/validators/studio";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@aliko/ui/accordion";
import { Button } from "@aliko/ui/button";

import type { Doc } from "../hooks/use-template-doc";
import type { BlockPatch } from "../utils/tree";
import { ICONS } from "../models/block-icons";
import { bindingIssues, BLOCK_LABELS, blockName } from "../utils/fields";
import { DataSection } from "./data-section";
import { GlobalsSection } from "./globals-section";
import { Choice, NumberField } from "./style-fields";

function Section(props: {
  value: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <AccordionItem value={props.value} className="px-4">
      <AccordionTrigger>{props.title}</AccordionTrigger>
      <AccordionContent className="space-y-2">
        {props.children}
      </AccordionContent>
    </AccordionItem>
  );
}

const yesNo: Record<"true" | "false", string> = { true: "Oui", false: "Non" };
const bool = (v: boolean | undefined) =>
  v === undefined ? undefined : v ? ("true" as const) : ("false" as const);
const toBool = (v: string | undefined) =>
  v === undefined ? undefined : v === "true";

export function StylePanel(props: {
  doc: Doc;
  resume: Resume;
  overflows: Record<string, number>;
  selected: Block | null;
  onPatch: (id: string, patch: BlockPatch) => void;
  onDelete: (id: string) => void;
  onSave: (block: Block) => void;
  onGlobals: (globals: TemplateGlobals) => void;
}) {
  const { selected } = props;
  return (
    <aside
      className="w-80 shrink-0 overflow-y-auto border-l"
      aria-label="Style"
    >
      <GlobalsSection globals={props.doc.globals} onChange={props.onGlobals} />
      {selected ? (
        <BlockStyleForm
          key={selected.id}
          doc={props.doc}
          block={selected}
          entryCount={
            selected.type === "repeater"
              ? props.resume[selected.collection].length
              : 0
          }
          overflow={props.overflows[selected.id] ?? 0}
          onPatch={props.onPatch}
          onDelete={props.onDelete}
          onSave={props.onSave}
        />
      ) : (
        <p className="text-muted-foreground border-b p-4 text-sm">
          Sélectionne un bloc sur la page ou dans les calques pour régler son
          style.
        </p>
      )}
    </aside>
  );
}

function BlockHeader(props: {
  block: Block;
  onSave: () => void;
  onDelete: () => void;
}) {
  const Icon = ICONS[props.block.type];
  return (
    <div className="flex items-center gap-3 border-b p-4">
      <span className="bg-muted grid size-9 shrink-0 place-items-center rounded-md border">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-sm font-semibold">
          {blockName(props.block)}
        </h2>
        <p className="text-muted-foreground text-xs">
          {BLOCK_LABELS[props.block.type]}
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Enregistrer dans mes blocs"
        title="Enregistrer dans mes blocs"
        onClick={props.onSave}
      >
        <BookmarkPlus />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Supprimer le bloc"
        title="Supprimer le bloc"
        onClick={props.onDelete}
      >
        <Trash2 />
      </Button>
    </div>
  );
}

function BlockStyleForm({
  doc,
  block,
  entryCount,
  overflow,
  onPatch,
  onDelete,
  onSave,
}: {
  doc: Doc;
  block: Block;
  entryCount: number;
  overflow: number;
  onPatch: (id: string, patch: BlockPatch) => void;
  onDelete: (id: string) => void;
  onSave: (block: Block) => void;
}) {
  const s = block.style;
  const set =
    <K extends keyof BlockStyle>(key: K) =>
    (value: BlockStyle[K] | undefined) => {
      const style = { ...s, [key]: value };
      if (value === undefined) delete style[key];
      onPatch(block.id, { style });
    };
  const issue = bindingIssues(doc.blocks).find((i) => i.blockId === block.id);
  const isBox = block.type === "container" || block.type === "repeater";
  const hasText = block.type === "text" || block.type === "heading";
  const hasData = block.type !== "divider" && block.type !== "container";

  return (
    <>
      <BlockHeader
        block={block}
        onSave={() => onSave(block)}
        onDelete={() => onDelete(block.id)}
      />
      <Accordion type="multiple" defaultValue={["data"]}>
        {hasData && (
          <Section value="data" title="Données">
            <DataSection
              blocks={doc.blocks}
              block={block}
              entryCount={entryCount}
              overflow={overflow}
              issue={issue?.message}
              onPatch={(patch) => onPatch(block.id, patch)}
            />
          </Section>
        )}
        {isBox && (
          <Section value="layout" title="Disposition">
            <Choice
              label="Direction"
              value={s.direction}
              options={{ column: "En colonne", row: "En ligne" }}
              onChange={set("direction")}
            />
            <Choice
              label="Alignement"
              value={s.align}
              options={{
                start: "Début",
                center: "Centre",
                end: "Fin",
                stretch: "Étiré",
              }}
              onChange={set("align")}
            />
            <Choice
              label="Répartition"
              value={s.justify}
              options={{
                start: "Début",
                center: "Centre",
                end: "Fin",
                between: "Espacé",
              }}
              onChange={set("justify")}
            />
            <Choice
              label="Retour à la ligne"
              value={bool(s.wrap)}
              options={yesNo}
              onChange={(v) => set("wrap")(toBool(v))}
            />
          </Section>
        )}

        <Section value="spacing" title="Espacement">
          {isBox && (
            <NumberField
              label="Écart"
              unit="px"
              min={0}
              max={96}
              value={s.gap}
              onChange={set("gap")}
            />
          )}
          <NumberField
            label="Marge int. horiz."
            unit="px"
            min={0}
            max={96}
            value={s.paddingX}
            onChange={set("paddingX")}
          />
          <NumberField
            label="Marge int. vert."
            unit="px"
            min={0}
            max={96}
            value={s.paddingY}
            onChange={set("paddingY")}
          />
          <NumberField
            label="Marge dessous"
            unit="px"
            min={0}
            max={96}
            value={s.marginBottom}
            onChange={set("marginBottom")}
          />
        </Section>

        <Section value="size" title="Taille">
          <Choice
            label="Largeur"
            value={s.width}
            options={{
              auto: "Automatique",
              full: "Pleine",
              "1/3": "Un tiers",
              "1/2": "La moitié",
              "2/3": "Deux tiers",
            }}
            onChange={set("width")}
          />
        </Section>

        {(hasText || isBox) && (
          <Section value="type" title="Typographie">
            <Choice
              label="Police"
              value={s.font}
              options={{
                heading: "Police des titres",
                body: "Police du texte",
              }}
              onChange={set("font")}
            />
            <NumberField
              label="Taille"
              unit="pt"
              min={6}
              max={48}
              step={0.5}
              value={s.fontSize}
              onChange={set("fontSize")}
            />
            <Choice
              label="Graisse"
              value={s.fontWeight}
              options={{
                "400": "Normale",
                "500": "Moyenne",
                "600": "Demi-grasse",
                "700": "Grasse",
              }}
              onChange={set("fontWeight")}
            />
            <Choice
              label="Italique"
              value={bool(s.italic)}
              options={yesNo}
              onChange={(v) => set("italic")(toBool(v))}
            />
            <Choice
              label="Capitales"
              value={bool(s.uppercase)}
              options={yesNo}
              onChange={(v) => set("uppercase")(toBool(v))}
            />
            <Choice
              label="Alignement"
              value={s.textAlign}
              options={{ left: "Gauche", center: "Centre", right: "Droite" }}
              onChange={set("textAlign")}
            />
            <Choice
              label="Couleur"
              value={s.color}
              options={{ text: "Encre", muted: "Atténuée", accent: "Accent" }}
              onChange={set("color")}
            />
          </Section>
        )}

        <Section value="fill" title="Fond et bordure">
          <Choice
            label="Fond"
            value={s.background}
            options={{
              none: "Aucun",
              muted: "Gris léger",
              accent: "Accent léger",
            }}
            onChange={set("background")}
          />
          <Choice
            label="Bordure"
            value={s.border}
            options={{
              none: "Aucune",
              bottom: "Dessous",
              top: "Dessus",
              left: "Gauche",
              all: "Tout autour",
            }}
            onChange={set("border")}
          />
        </Section>
      </Accordion>
    </>
  );
}
