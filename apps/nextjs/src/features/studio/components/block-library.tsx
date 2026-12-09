"use client";

import { MoreHorizontal, Share2, Trash2 } from "lucide-react";

import type { SavedBlock } from "@aliko/validators/studio";
import { Badge } from "@aliko/ui/badge";
import { Button } from "@aliko/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@aliko/ui/dropdown-menu";

import { PRO_PAUSED } from "~/features/entitlements";
import { startDrag } from "../hooks/use-canvas-drop";
import { isFree } from "../utils/gallery";

const Title = (props: { id: string; children: string }) => (
  <h3
    id={props.id}
    className="text-muted-foreground mt-3 mb-1.5 text-[11px] font-semibold tracking-wide uppercase"
  >
    {props.children}
  </h3>
);

/** « Mes blocs » et « Communauté » : clic pour insérer, ou glisser sur la page. */
export function BlockLibrary(props: {
  mine: SavedBlock[];
  shared: SavedBlock[];
  onAdd: (saved: SavedBlock) => void;
  onRemove: (saved: SavedBlock) => void;
  onToggleShare: (saved: SavedBlock) => void;
}) {
  return (
    <>
      <Title id="studio-my-blocks">Mes blocs</Title>
      {props.mine.length === 0 ? (
        <p className="text-muted-foreground text-xs">
          Sélectionne un bloc de la page puis « Enregistrer dans mes blocs ».
        </p>
      ) : (
        <ul aria-labelledby="studio-my-blocks" className="space-y-0.5">
          {props.mine.map((saved) => (
            <LibraryRow key={saved.id} saved={saved} onAdd={props.onAdd}>
              <RowMenu
                saved={saved}
                onRemove={props.onRemove}
                onToggleShare={props.onToggleShare}
              />
            </LibraryRow>
          ))}
        </ul>
      )}
      <Title id="studio-community-blocks">Communauté</Title>
      {props.shared.length === 0 ? (
        <p className="text-muted-foreground text-xs">
          Aucun bloc partagé pour l’instant.
        </p>
      ) : (
        <ul aria-labelledby="studio-community-blocks" className="space-y-0.5">
          {props.shared.map((saved) => (
            <LibraryRow key={saved.id} saved={saved} onAdd={props.onAdd} />
          ))}
        </ul>
      )}
    </>
  );
}

function LibraryRow(props: {
  saved: SavedBlock;
  onAdd: (saved: SavedBlock) => void;
  children?: React.ReactNode;
}) {
  const { saved } = props;
  return (
    <li className="hover:bg-accent flex items-center gap-1 rounded-md text-xs">
      <button
        type="button"
        draggable
        onDragStart={(e) => startDrag(e, { kind: "saved", id: saved.id })}
        onClick={() => props.onAdd(saved)}
        className="flex min-w-0 flex-1 cursor-grab items-center gap-1.5 px-2 py-1.5 text-left font-medium active:cursor-grabbing"
      >
        <span className="truncate">{saved.name}</span>
        {!PRO_PAUSED && !isFree([saved.block]) && (
          <Badge variant="outline" className="ml-auto px-1 py-0 text-[10px]">
            Pro
          </Badge>
        )}
      </button>
      {props.children}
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
