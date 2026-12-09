"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import type { TemplateGlobals } from "@aliko/validators/studio";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@aliko/ui/collapsible";

import { FONT_LABELS } from "../utils/render";
import { AccentInput, Choice, NumberField } from "./style-fields";

/** Styles du modèle : une ligne résumée, dépliée à la demande. */
export function GlobalsSection(props: {
  globals: TemplateGlobals;
  onChange: (g: TemplateGlobals) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="border-b">
      <CollapsibleTrigger className="hover:bg-accent flex w-full items-center gap-2 p-4 text-left">
        <span className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
          Styles du modèle
        </span>
        <span
          aria-hidden
          className="ml-auto size-3 rounded-full border"
          style={{ background: props.globals.accent }}
        />
        <span className="text-muted-foreground truncate text-xs">
          {FONT_LABELS[props.globals.headingFont]}
        </span>
        <ChevronDown
          className={`text-muted-foreground size-4 shrink-0 transition-transform duration-(--duration-state) ${open ? "rotate-180" : ""}`}
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <GlobalsForm globals={props.globals} onChange={props.onChange} />
      </CollapsibleContent>
    </Collapsible>
  );
}

function GlobalsForm(props: {
  globals: TemplateGlobals;
  onChange: (g: TemplateGlobals) => void;
}) {
  const g = props.globals;
  const fonts = FONT_LABELS;
  return (
    <div className="space-y-2 px-4 pb-4">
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
    </div>
  );
}
