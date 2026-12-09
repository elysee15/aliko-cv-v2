"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";

import type {
  Block,
  CollectionKey,
  RepeaterBlock,
  RepeaterOverflow,
} from "@aliko/validators/studio";
import { Button } from "@aliko/ui/button";
import { Input } from "@aliko/ui/input";
import { Label } from "@aliko/ui/label";
import { RadioGroup, RadioGroupItem } from "@aliko/ui/radio-group";
import { Switch } from "@aliko/ui/switch";

import type { BlockPatch } from "../utils/tree";
import { COLLECTION_LABELS, fieldsFor } from "../utils/fields";
import { Choice } from "./style-fields";

const ORDERS: Record<RepeaterBlock["order"], string> = {
  cv: "Ordre du CV",
  recent: "Plus récent d’abord",
};

/** Section « Données » : ce que le bloc affiche, et pour un répéteur ses règles. */
export function DataSection(props: {
  blocks: Block[];
  block: Block;
  entryCount: number;
  overflow: number;
  issue: string | undefined;
  onPatch: (patch: BlockPatch) => void;
}) {
  const { block, onPatch } = props;
  return (
    <div className="space-y-3">
      {block.type === "text" && (
        <Choice
          required
          label="Champ du CV"
          placeholder="Choisir un champ"
          value={block.field || undefined}
          options={Object.fromEntries(
            fieldsFor(props.blocks, block.id).map((f) => [f.key, f.label]),
          )}
          onChange={(field) => field && onPatch({ field })}
        />
      )}
      {block.type === "heading" && (
        <CollectionChoice
          value={block.collection}
          onChange={(collection) => onPatch({ collection })}
        />
      )}
      {block.type === "repeater" && (
        <RepeaterData
          block={block}
          entryCount={props.entryCount}
          overflow={props.overflow}
          onPatch={onPatch}
        />
      )}
      {props.issue && <p className="text-destructive text-xs">{props.issue}</p>}
    </div>
  );
}

function CollectionChoice(props: {
  value: CollectionKey;
  onChange: (c: CollectionKey) => void;
}) {
  const options: Record<CollectionKey, string> = COLLECTION_LABELS;
  return (
    <Choice
      required
      label="Section"
      value={props.value}
      options={options}
      onChange={(c) => c && props.onChange(c)}
    />
  );
}

const Row = (props: { label: string; children: React.ReactNode }) => (
  <div className="grid grid-cols-[6.5rem_1fr] items-center gap-2 text-xs">
    <span className="text-muted-foreground">{props.label}</span>
    <div className="flex min-w-0 items-center gap-2">{props.children}</div>
  </div>
);

function RepeaterData(props: {
  block: RepeaterBlock;
  entryCount: number;
  overflow: number;
  onPatch: (patch: BlockPatch) => void;
}) {
  const { block, onPatch } = props;
  const [changing, setChanging] = useState(false);
  const label = COLLECTION_LABELS[block.collection];
  return (
    <>
      <Row label="Lié à">
        <span className="bg-muted truncate rounded-full border px-2 py-0.5 font-medium">
          {label}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto h-7 px-2 text-xs"
          aria-expanded={changing}
          onClick={() => setChanging((v) => !v)}
        >
          Changer
        </Button>
      </Row>
      {changing && (
        <CollectionChoice
          value={block.collection}
          onChange={(collection) => {
            onPatch({ collection });
            setChanging(false);
          }}
        />
      )}
      <Row label="Source">
        <span className="tabular-nums">
          {label} du CV · {props.entryCount} entrées
        </span>
      </Row>
      <Choice
        required
        label="Ordre"
        value={block.order}
        options={ORDERS}
        onChange={(order) => order && onPatch({ order })}
      />
      <OverflowRules
        id={block.id}
        value={block.overflow}
        onChange={(overflow) => onPatch({ overflow })}
      />
      {props.overflow > 0 && (
        <p
          role="alert"
          className="border-destructive text-destructive bg-background flex gap-2 rounded-md border p-2 text-xs"
        >
          <TriangleAlert className="size-4 shrink-0" />
          <span className="tabular-nums">
            Réduire l’espacement ne suffit pas : {props.overflow} entrées
            sortent de la page 1. Essaie « Passer à la page suivante ».
          </span>
        </p>
      )}
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={`${block.id}-hide`} className="text-xs font-normal">
          Si vide : masquer la section
        </Label>
        <Switch
          id={`${block.id}-hide`}
          checked={block.hideEmpty}
          onCheckedChange={(hideEmpty) => onPatch({ hideEmpty })}
        />
      </div>
    </>
  );
}

function OverflowRules(props: {
  id: string;
  value: RepeaterOverflow;
  onChange: (overflow: RepeaterOverflow) => void;
}) {
  const { id, value, onChange } = props;
  const [max, setMax] = useState(value.mode === "cut" ? value.max : 3);
  // Brouillon texte : on peut vider le champ pour retaper ; resynchronisé par annuler/rétablir.
  const [draft, setDraft] = useState(String(max));
  const [synced, setSynced] = useState(value);
  if (synced !== value) {
    setSynced(value);
    if (value.mode === "cut") {
      setMax(value.max);
      setDraft(String(value.max));
    }
  }
  const pick = (mode: string) =>
    onChange(
      mode === "cut"
        ? { mode, max }
        : { mode: mode === "shrink" ? "shrink" : "flow" },
    );
  return (
    <fieldset className="space-y-2">
      <legend className="text-muted-foreground mb-2 text-[11px] font-semibold tracking-wide uppercase">
        Si le contenu dépasse
      </legend>
      <RadioGroup value={value.mode} onValueChange={pick}>
        <Option id={id} value="flow" label="Passer à la page suivante" />
        <Option id={id} value="shrink" label="Réduire l’espacement" />
        <div className="flex items-center gap-2 text-xs">
          <RadioGroupItem value="cut" id={`${id}-cut`} />
          <Label htmlFor={`${id}-cut`} className="text-xs font-normal">
            Couper après
          </Label>
          <Input
            type="number"
            inputSize="sm"
            aria-label="Nombre d’entrées gardées"
            className="h-7 w-14 text-xs tabular-nums"
            min={1}
            max={100}
            value={draft}
            disabled={value.mode !== "cut"}
            onBlur={() => setDraft(String(max))}
            onChange={(e) => {
              setDraft(e.target.value);
              const n = e.target.valueAsNumber;
              if (!Number.isInteger(n) || n < 1 || n > 100) return;
              setMax(n);
              onChange({ mode: "cut", max: n });
            }}
          />
          <span className="text-muted-foreground">entrées</span>
        </div>
      </RadioGroup>
    </fieldset>
  );
}

const Option = (props: { id: string; value: string; label: string }) => (
  <div className="flex items-center gap-2">
    <RadioGroupItem value={props.value} id={`${props.id}-${props.value}`} />
    <Label
      htmlFor={`${props.id}-${props.value}`}
      className="text-xs font-normal"
    >
      {props.label}
    </Label>
  </div>
);
