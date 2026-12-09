"use client";

import type { DragEndEvent } from "@dnd-kit/core";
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
  Columns2,
  GripVertical,
  Heading,
  Minus,
  Repeat,
  TriangleAlert,
  Type,
} from "lucide-react";

import type { Block, BlockType, SavedBlock } from "@aliko/validators/studio";
import { cn } from "@aliko/ui";
import { Badge } from "@aliko/ui/badge";

import {
  bindingIssues,
  BLOCK_LABELS,
  COLLECTION_LABELS,
  fieldLabel,
} from "../utils/fields";
import { PRO_PAUSED } from "~/features/entitlements";

import { startDrag } from "../hooks/use-canvas-drop";
import { CATALOG } from "../models/catalog";
import { BlockLibrary } from "./block-library";
import { isParent } from "../utils/tree";

const ICONS: Record<BlockType, typeof Type> = {
  text: Type,
  heading: Heading,
  repeater: Repeat,
  container: Columns2,
  divider: Minus,
};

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

export function LeftPanel(props: {
  blocks: Block[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: (type: BlockType) => void;
  onMove: (id: string, parentId: string | null, index: number) => void;
  library: {
    mine: SavedBlock[];
    shared: SavedBlock[];
    onAdd: (saved: SavedBlock) => void;
    onRemove: (saved: SavedBlock) => void;
    onToggleShare: (saved: SavedBlock) => void;
  };
}) {
  const rows = flatten(props.blocks);
  const issues = new Set(bindingIssues(props.blocks).map((i) => i.blockId));
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const empty = props.blocks.length === 0;

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const target = rows.find((r) => r.block.id === over.id);
    // Déposé sur un calque : prend sa place, dans le même parent que lui.
    if (target) props.onMove(String(active.id), target.parentId, target.index);
  }

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r">
      <section
        aria-labelledby="studio-add"
        className={cn("border-b p-3", empty && "bg-sidebar-accent")}
      >
        <h2
          id="studio-add"
          className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase"
        >
          Ajouter
        </h2>
        {empty && (
          <p className="mb-2 text-sm font-medium">Ajoute ton premier bloc</p>
        )}
        <ul className="grid grid-cols-2 gap-1.5">
          {CATALOG.map(({ type, tier }) => {
            const Icon = ICONS[type];
            return (
              <li key={type}>
                <button
                  type="button"
                  draggable
                  onDragStart={(e) => startDrag(e, { kind: "new", type })}
                  onClick={() => props.onAdd(type)}
                  className="hover:bg-accent bg-background flex w-full cursor-grab items-center gap-2 rounded-md border px-2 py-1.5 text-left text-xs font-medium active:cursor-grabbing"
                >
                  <Icon className="text-muted-foreground size-3.5" />
                  {BLOCK_LABELS[type]}
                  {tier === "pro" && !PRO_PAUSED && (
                    <Badge
                      variant="outline"
                      className="ml-auto px-1 py-0 text-[10px]"
                    >
                      Pro
                    </Badge>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="max-h-56 overflow-y-auto">
          <BlockLibrary {...props.library} />
        </div>
      </section>
      <section
        aria-labelledby="studio-layers"
        className="min-h-0 flex-1 overflow-y-auto p-3"
      >
        <h2
          id="studio-layers"
          className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase"
        >
          Calques
        </h2>
        {empty ? (
          <p className="text-muted-foreground text-xs">La page est vide.</p>
        ) : (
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
        )}
      </section>
    </aside>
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
