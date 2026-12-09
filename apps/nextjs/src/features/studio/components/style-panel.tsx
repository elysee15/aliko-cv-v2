"use client";

import { useEffect, useRef } from "react";
import { BookmarkPlus, Trash2 } from "lucide-react";

import type {
  Block,
  BlockStyle,
  CollectionKey,
  TemplateGlobals,
} from "@aliko/validators/studio";
import { Button } from "@aliko/ui/button";
import { Input } from "@aliko/ui/input";
import { Label } from "@aliko/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@aliko/ui/select";

import type { Doc } from "../hooks/use-template-doc";
import type { BlockPatch } from "../utils/tree";
import {
  bindingIssues,
  BLOCK_LABELS,
  COLLECTION_LABELS,
  fieldsFor,
} from "../utils/fields";
import { FONT_LABELS } from "../utils/render";

const DEFAULT = "__default";

function Choice<T extends string>(props: {
  label: string;
  value: T | undefined;
  options: Record<T, string>;
  onChange: (value: T | undefined) => void;
  /** Sans « Par défaut » : la valeur est obligatoire (champ lié, collection…). */
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] items-center gap-2">
      <Label className="text-xs">{props.label}</Label>
      <Select
        value={props.value ?? (props.required ? "" : DEFAULT)}
        onValueChange={(v) =>
          props.onChange(v === DEFAULT ? undefined : (v as T))
        }
      >
        <SelectTrigger
          inputSize="sm"
          className="h-8 text-xs"
          aria-label={props.label}
        >
          <SelectValue placeholder={props.placeholder} />
        </SelectTrigger>
        <SelectContent>
          {!props.required && (
            <SelectItem value={DEFAULT}>Par défaut</SelectItem>
          )}
          {(Object.entries(props.options) as [T, string][]).map(
            ([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ),
          )}
        </SelectContent>
      </Select>
    </div>
  );
}

function NumberField(props: {
  label: string;
  value: number | undefined;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (value: number | undefined) => void;
}) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] items-center gap-2">
      <Label className="text-xs">{props.label}</Label>
      <div className="flex items-center gap-1.5">
        <Input
          type="number"
          inputSize="sm"
          className="h-8 text-xs tabular-nums"
          aria-label={props.label}
          min={props.min}
          max={props.max}
          step={props.step ?? 1}
          placeholder="Défaut"
          value={props.value ?? ""}
          onChange={(e) => {
            if (e.target.value === "") return props.onChange(undefined);
            const n = e.target.valueAsNumber;
            // Hors bornes : refusé ici plutôt que rejeté par le schéma à l'enregistrement.
            if (Number.isFinite(n) && n >= props.min && n <= props.max)
              props.onChange(n);
          }}
        />
        <span className="text-muted-foreground w-5 text-xs">{props.unit}</span>
      </div>
    </div>
  );
}

function Group(props: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2 border-b p-4">
      <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
        {props.title}
      </h3>
      {props.children}
    </section>
  );
}

const yesNo: Record<"true" | "false", string> = { true: "Oui", false: "Non" };
const bool = (v: boolean | undefined) =>
  v === undefined ? undefined : v ? ("true" as const) : ("false" as const);
const toBool = (v: string | undefined) =>
  v === undefined ? undefined : v === "true";

export function StylePanel(props: {
  doc: Doc;
  selected: Block | null;
  onPatch: (id: string, patch: BlockPatch) => void;
  onDelete: (id: string) => void;
  onSave: (block: Block) => void;
  onGlobals: (globals: TemplateGlobals) => void;
}) {
  return (
    <aside
      className="w-80 shrink-0 overflow-y-auto border-l"
      aria-label="Style"
    >
      {props.selected ? (
        <BlockStyleForm
          doc={props.doc}
          block={props.selected}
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
      <GlobalsForm globals={props.doc.globals} onChange={props.onGlobals} />
    </aside>
  );
}

function BlockStyleForm({
  doc,
  block,
  onPatch,
  onDelete,
  onSave,
}: {
  doc: Doc;
  block: Block;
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
  const collections: Record<CollectionKey, string> = COLLECTION_LABELS;

  return (
    <>
      <div className="flex items-center justify-between border-b p-4">
        <h2 className="text-sm font-semibold">{BLOCK_LABELS[block.type]}</h2>
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto"
          aria-label="Enregistrer dans mes blocs"
          title="Enregistrer dans mes blocs"
          onClick={() => onSave(block)}
        >
          <BookmarkPlus />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onDelete(block.id)}>
          <Trash2 />
          Supprimer
        </Button>
      </div>

      {block.type !== "divider" && block.type !== "container" && (
        <Group title="Données">
          {block.type === "text" ? (
            <Choice
              required
              label="Champ du CV"
              placeholder="Choisir un champ"
              value={block.field || undefined}
              options={Object.fromEntries(
                fieldsFor(doc.blocks, block.id).map((f) => [f.key, f.label]),
              )}
              onChange={(field) => field && onPatch(block.id, { field })}
            />
          ) : (
            <Choice
              required
              label="Section"
              value={block.collection}
              options={collections}
              onChange={(collection) =>
                collection && onPatch(block.id, { collection })
              }
            />
          )}
          {issue && <p className="text-destructive text-xs">{issue.message}</p>}
          {block.type === "repeater" && (
            <p className="text-muted-foreground text-xs">
              Ce bloc se répète une fois par élément de la section dans le CV.
            </p>
          )}
        </Group>
      )}

      {isBox && (
        <Group title="Disposition">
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
        </Group>
      )}

      <Group title="Espacement">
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
      </Group>

      <Group title="Taille">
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
      </Group>

      {(hasText || isBox) && (
        <Group title="Typographie">
          <Choice
            label="Police"
            value={s.font}
            options={{ heading: "Police des titres", body: "Police du texte" }}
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
        </Group>
      )}

      <Group title="Fond et bordure">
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
      </Group>
    </>
  );
}

function GlobalsForm(props: {
  globals: TemplateGlobals;
  onChange: (g: TemplateGlobals) => void;
}) {
  const g = props.globals;
  const fonts = FONT_LABELS;
  return (
    <Group title="Styles globaux du modèle">
      <AccentInput
        value={g.accent}
        onCommit={(accent) => props.onChange({ ...g, accent })}
      />
      <Choice
        required
        label="Police des titres"
        value={g.headingFont}
        options={fonts}
        onChange={(v) => v && props.onChange({ ...g, headingFont: v })}
      />
      <Choice
        required
        label="Police du texte"
        value={g.bodyFont}
        options={fonts}
        onChange={(v) => v && props.onChange({ ...g, bodyFont: v })}
      />
      <NumberField
        label="Taille du texte"
        unit="pt"
        min={7}
        max={14}
        step={0.5}
        value={g.baseSize}
        onChange={(v) =>
          v !== undefined && props.onChange({ ...g, baseSize: v })
        }
      />
      <NumberField
        label="Espacement"
        unit="×"
        min={0.5}
        max={2}
        step={0.1}
        value={g.spacing}
        onChange={(v) =>
          v !== undefined && props.onChange({ ...g, spacing: v })
        }
      />
    </Group>
  );
}

function AccentInput(props: {
  value: string;
  onCommit: (value: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const { value, onCommit } = props;
  useEffect(() => {
    const input = ref.current;
    if (!input) return;
    // `change` natif : une seule entrée d'historique à la validation du sélecteur,
    // pas une par teinte survolée (le onChange de React suit `input`).
    const commit = () => input.value !== value && onCommit(input.value);
    input.addEventListener("change", commit);
    return () => input.removeEventListener("change", commit);
  }, [value, onCommit]);
  return (
    <div className="grid grid-cols-[6.5rem_1fr] items-center gap-2">
      <Label htmlFor="studio-accent" className="text-xs">
        Couleur d’accent
      </Label>
      <input
        ref={ref}
        key={value}
        id="studio-accent"
        type="color"
        className="h-8 w-16 cursor-pointer rounded-md border bg-transparent"
        defaultValue={value}
      />
    </div>
  );
}
