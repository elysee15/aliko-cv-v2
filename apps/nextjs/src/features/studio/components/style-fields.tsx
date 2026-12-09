"use client";

import { useEffect, useRef } from "react";

import { Input } from "@aliko/ui/input";
import { Label } from "@aliko/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@aliko/ui/select";

const DEFAULT = "__default";

export function Choice<T extends string>(props: {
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

export function NumberField(props: {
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

export function AccentInput(props: {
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
