"use client";

import { useState } from "react";
import { MoreHorizontal, Plus, Search, Share2, Trash2 } from "lucide-react";

import type { SavedBlock } from "@aliko/validators/studio";
import { TemplateGlobalsSchema } from "@aliko/validators/studio";
import { Badge } from "@aliko/ui/badge";
import { Button } from "@aliko/ui/button";
import { Checkbox } from "@aliko/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@aliko/ui/dropdown-menu";
import { Input } from "@aliko/ui/input";
import { Label } from "@aliko/ui/label";

import { PRO_PAUSED } from "~/features/entitlements";
import { startDrag } from "../hooks/use-canvas-drop";
import { SAMPLE_RESUME } from "../models/samples";
import type { BlockCategory, BlockFilters } from "../utils/block-library";
import { BLOCK_CATEGORIES, filterBlocks } from "../utils/block-library";
import { isFree } from "../utils/gallery";
import { renderTemplate } from "../utils/render";

const ALL_GLOBALS = TemplateGlobalsSchema.parse({});

const Title = (props: { id: string; children: React.ReactNode }) => (
  <h3
    id={props.id}
    className="text-muted-foreground mt-4 mb-2 text-[11px] font-semibold tracking-wide uppercase"
  >
    {props.children}
  </h3>
);

/** Onglet « Communauté » : recherche, filtres, puis mes blocs et ceux partagés. */
export function CommunityTab(props: {
  mine: SavedBlock[];
  shared: SavedBlock[];
  onAdd: (saved: SavedBlock) => void;
  onRemove: (saved: SavedBlock) => void;
  onToggleShare: (saved: SavedBlock) => void;
}) {
  const [filters, setFilters] = useState<BlockFilters>({
    query: "",
    robots: false,
  });
  const mine = filterBlocks(props.mine, filters);
  // Mes blocs partagés sont déjà dans « Mes blocs ».
  const shared = filterBlocks(
    props.shared.filter((s) => !props.mine.includes(s)),
    filters,
  );

  return (
    <>
      <BlockFiltersBar filters={filters} onChange={setFilters} />
      <Title id="studio-my-blocks">Mes blocs</Title>
      {mine.length === 0 ? (
        <p className="text-muted-foreground text-xs">
          {props.mine.length === 0
            ? "Sélectionne un bloc de la page puis « Enregistrer dans mes blocs »."
            : "Aucun de tes blocs ne correspond."}
        </p>
      ) : (
        <ul aria-labelledby="studio-my-blocks" className="grid grid-cols-2 gap-2">
          {mine.map((saved) => (
            <BlockCard key={saved.id} saved={saved} by="Moi" onAdd={props.onAdd}>
              <RowMenu
                saved={saved}
                onRemove={props.onRemove}
                onToggleShare={props.onToggleShare}
              />
            </BlockCard>
          ))}
        </ul>
      )}
      <Title id="studio-community-blocks">
        Communauté · <span className="tabular-nums">{shared.length}</span>{" "}
        {shared.length > 1 ? "blocs" : "bloc"}
      </Title>
      {shared.length === 0 ? (
        <p className="text-muted-foreground text-xs">
          Aucun bloc partagé ne correspond.
        </p>
      ) : (
        <ul aria-labelledby="studio-community-blocks" className="grid grid-cols-2 gap-2">
          {shared.map((saved) => (
            <BlockCard key={saved.id} saved={saved} by="Aliko" onAdd={props.onAdd} />
          ))}
        </ul>
      )}
      <p className="text-muted-foreground mt-4 text-xs">
        Glisse sur la page, ou clique pour insérer après la sélection.
      </p>
    </>
  );
}

function BlockFiltersBar(props: {
  filters: BlockFilters;
  onChange: (filters: BlockFilters) => void;
}) {
  const { filters, onChange } = props;
  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
        <Input
          type="search"
          inputSize="sm"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          placeholder="Rechercher un bloc"
          aria-label="Rechercher un bloc"
          className="pl-8"
        />
      </div>
      <div role="group" aria-label="Catégorie" className="flex flex-wrap gap-1.5">
        {(Object.keys(BLOCK_CATEGORIES) as BlockCategory[]).map((key) => {
          const on = filters.category === key;
          return (
            <Button
              key={key}
              type="button"
              variant={on ? "secondary" : "outline"}
              size="sm"
              aria-pressed={on}
              onClick={() =>
                onChange({ ...filters, category: on ? undefined : key })
              }
              className="h-7 rounded-full px-2.5 text-xs"
            >
              {BLOCK_CATEGORIES[key]}
            </Button>
          );
        })}
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="studio-blocks-robots"
          checked={filters.robots}
          onCheckedChange={(c) => onChange({ ...filters, robots: c === true })}
        />
        <Label htmlFor="studio-blocks-robots" className="text-xs font-normal">
          Compatible robots de recrutement
        </Label>
      </div>
    </div>
  );
}

/** Carte d'un bloc : aperçu réel (même moteur que le PDF), clic pour insérer, ou glisser. */
function BlockCard(props: {
  saved: SavedBlock;
  by: string;
  onAdd: (saved: SavedBlock) => void;
  children?: React.ReactNode;
}) {
  const { saved } = props;
  return (
    <li className="bg-card hover:border-foreground/30 relative rounded-lg border">
      <button
        type="button"
        draggable
        onDragStart={(e) => startDrag(e, { kind: "saved", id: saved.id })}
        onClick={() => props.onAdd(saved)}
        aria-label={`Insérer ${saved.name}`}
        className="group flex w-full cursor-grab flex-col p-1.5 text-left active:cursor-grabbing"
      >
        <div
          aria-hidden
          className="relative h-16 w-full overflow-hidden rounded-md border bg-(--document)"
        >
          <div className="pointer-events-none origin-top-left [zoom:0.16]">
            {renderTemplate(
              { blocks: [saved.block], globals: ALL_GLOBALS },
              SAMPLE_RESUME,
              { mode: "print" },
            )}
          </div>
          <span className="bg-background group-hover:bg-accent absolute top-1 right-1 grid size-6 place-items-center rounded-full border">
            <Plus className="size-3.5" />
          </span>
        </div>
        <span className="mt-2 line-clamp-2 px-0.5 text-xs leading-snug font-semibold">
          {saved.name}
        </span>
        <span className="text-muted-foreground mt-0.5 flex items-center gap-1 px-0.5 pr-6 text-[11px]">
          {props.by}
          {!PRO_PAUSED && !isFree([saved.block]) && (
            <Badge variant="outline" className="px-1 py-0 text-[10px]">
              Pro
            </Badge>
          )}
        </span>
      </button>
      {props.children && (
        <div className="absolute right-1 bottom-1">{props.children}</div>
      )}
    </li>
  );
}

function RowMenu(props: {
  saved: SavedBlock;
  onRemove: (saved: SavedBlock) => void;
  onToggleShare: (saved: SavedBlock) => void;
}) {
  const { saved } = props;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-6"
          aria-label={`Actions sur ${saved.name}`}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => props.onToggleShare(saved)}>
          <Share2 />
          {saved.sharedAt ? "Retirer de la communauté" : "Partager avec la communauté"}
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => props.onRemove(saved)}
        >
          <Trash2 />
          Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
