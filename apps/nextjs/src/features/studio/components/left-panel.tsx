"use client";

import type { DragEndEvent } from "@dnd-kit/core";
import { useState } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  GripVertical,
  Layers,
  Plus,
  SquarePlus,
  TriangleAlert,
  Users,
} from "lucide-react";

import type { Block, BlockType, SavedBlock } from "@aliko/validators/studio";
import { cn } from "@aliko/ui";
import { Badge } from "@aliko/ui/badge";

import { PRO_PAUSED } from "~/features/entitlements";
import { startDrag } from "../hooks/use-canvas-drop";
import { ICONS } from "../models/block-icons";
import { CATALOG } from "../models/catalog";
import {
  bindingIssues,
  BLOCK_LABELS,
  COLLECTION_LABELS,
  fieldLabel,
} from "../utils/fields";
import { isParent } from "../utils/tree";
import { CommunityTab } from "./block-library";

interface Row {
  block: Block;
  depth: number;
  parentId: string | null;
  index: number;
}

function flatten(
  blocks: Block[],
  depth = 0,
  parentId: string | null = null,
): Row[] {
  return blocks.flatMap((block, index) => [
    { block, depth, parentId, index },
    ...(isParent(block) ? flatten(block.children, depth + 1, block.id) : []),
  ]);
}

const describe = (block: Block) => {
  if (block.type === "text")
    return block.field ? fieldLabel(block.field) : "Non lié";
  if (block.type === "heading" || block.type === "repeater")
    return COLLECTION_LABELS[block.collection];
  if (block.type === "container")
    return block.style.direction === "row" ? "En ligne" : "En colonne";
  return "";
};

interface LibraryProps {
  mine: SavedBlock[];
  shared: SavedBlock[];
  onAdd: (saved: SavedBlock) => void;
  onRemove: (saved: SavedBlock) => void;
  onToggleShare: (saved: SavedBlock) => void;
}

const TABS = [
  { id: "add", label: "Ajouter", Icon: SquarePlus },
  { id: "layers", label: "Calques", Icon: Layers },
  { id: "community", label: "Communauté", Icon: Users },
] as const;
type Tab = (typeof TABS)[number]["id"];

export function LeftPanel(props: {
  blocks: Block[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: (type: BlockType) => void;
  onMove: (id: string, parentId: string | null, index: number) => void;
  library: LibraryProps;
}) {
  const [tab, setTab] = useState<Tab>("add");

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r">
      <div
        role="tablist"
        aria-label="Panneau"
        className="grid shrink-0 grid-cols-3 gap-1 border-b p-2"
      >
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`studio-tab-${id}`}
            aria-selected={tab === id}
            aria-controls="studio-tabpanel"
            onClick={() => setTab(id)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium",
              tab === id
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-accent",
            )}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="studio-tabpanel"
        aria-labelledby={`studio-tab-${tab}`}
        className="min-h-0 flex-1 overflow-y-auto p-3"
      >
        {tab === "add" && (
          <AddTab empty={props.blocks.length === 0} onAdd={props.onAdd} />
        )}
        {tab === "layers" && <LayersTab {...props} />}
        {tab === "community" && <CommunityTab {...props.library} />}
      </div>
    </aside>
  );
}

function AddTab(props: { empty: boolean; onAdd: (type: BlockType) => void }) {
  return (
    <>
      {props.empty && (
        <p className="mb-2 text-sm font-medium">Ajoute ton premier bloc</p>
      )}
      <ul className="space-y-0.5">
        {CATALOG.map(({ type, tier }) => {
          const Icon = ICONS[type];
          return (
            <li key={type}>
              <button
                type="button"
                draggable
                onDragStart={(e) => startDrag(e, { kind: "new", type })}
                onClick={() => props.onAdd(type)}
                className="hover:bg-accent flex w-full cursor-grab items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm active:cursor-grabbing"
              >
                <Icon className="text-muted-foreground size-4" />
                {BLOCK_LABELS[type]}
                {tier === "pro" && !PRO_PAUSED && (
                  <Badge variant="outline" className="px-1 py-0 text-[10px]">
                    Pro
                  </Badge>
                )}
                <Plus className="text-muted-foreground ml-auto size-4" />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-muted-foreground mt-4 text-xs">
        Glisse sur la page, ou clique pour insérer après la sélection.
      </p>
    </>
  );
}

function LayersTab(props: {
  blocks: Block[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMove: (id: string, parentId: string | null, index: number) => void;
}) {
  const rows = flatten(props.blocks);
  const issues = new Set(bindingIssues(props.blocks).map((i) => i.blockId));
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const target = rows.find((r) => r.block.id === over.id);
    // Déposé sur un calque : prend sa place, dans le même parent que lui.
    if (target) props.onMove(String(active.id), target.parentId, target.index);
  }

  if (rows.length === 0)
    return <p className="text-muted-foreground text-xs">La page est vide.</p>;
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext
        items={rows.map((r) => r.block.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="space-y-0.5">
          {rows.map((row) => (
            <LayerRow
              key={row.block.id}
              row={row}
              selected={row.block.id === props.selectedId}
              unbound={issues.has(row.block.id)}
              onSelect={props.onSelect}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function LayerRow(props: {
  row: Row;
  selected: boolean;
  unbound: boolean;
  onSelect: (id: string) => void;
}) {
  const { block, depth } = props.row;
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });
  const Icon = ICONS[block.type];
  return (
    <li
      ref={setNodeRef}
      style={{
        transform: transform
          ? `translate3d(0, ${transform.y}px, 0)`
          : undefined,
        transition,
        paddingLeft: depth * 12,
      }}
      className={cn("relative", isDragging && "z-10 opacity-70")}
    >
      <div
        className={cn(
          "flex items-center gap-1 rounded-md pr-1 text-xs",
          props.selected
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "hover:bg-accent",
        )}
      >
        <button
          type="button"
          aria-label={`Déplacer ${BLOCK_LABELS[block.type]}`}
          className="text-muted-foreground cursor-grab p-1 active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => props.onSelect(block.id)}
          aria-current={props.selected || undefined}
          className="flex min-w-0 flex-1 items-center gap-1.5 py-1.5 text-left"
        >
          <Icon className="size-3.5 shrink-0" />
          <span className="font-medium">{BLOCK_LABELS[block.type]}</span>
          <span className="text-muted-foreground truncate">
            {describe(block)}
          </span>
          {props.unbound && (
            <TriangleAlert
              aria-label="Champ à lier"
              className="text-destructive ml-auto size-3.5 shrink-0"
            />
          )}
        </button>
      </div>
    </li>
  );
}
