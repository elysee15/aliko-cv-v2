import type { Block } from "@aliko/validators/studio";

import { findBlock, findParent, isParent, removeBlock } from "./tree";

/** Où tombe un bloc par rapport au bloc survolé. */
export type DropZone = "before" | "after" | "inside";

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Le côté du bloc survolé que vise le pointeur, sur l'axe de son parent
 * (`row` : colonnes côte à côte). Un parent garde sa moitié centrale pour « dedans ».
 */
export function dropZone(
  box: Box,
  x: number,
  y: number,
  opts: { parent: boolean; row: boolean },
): DropZone {
  const ratio = opts.row
    ? (x - box.left) / (box.width || 1)
    : (y - box.top) / (box.height || 1);
  if (!opts.parent) return ratio < 0.5 ? "before" : "after";
  if (ratio < 0.25) return "before";
  if (ratio > 0.75) return "after";
  return "inside";
}

/**
 * Le parent et l'index où insérer le bloc déposé (`dragId` null : bloc neuf).
 * L'index se lit après retrait du bloc déplacé, comme `moveBlock` l'attend.
 * `null` : dépôt impossible (sur lui-même ou dans ses descendants).
 */
export function planDrop(
  blocks: Block[],
  dragId: string | null,
  targetId: string | null,
  zone: DropZone,
): { parentId: string | null; index: number } | null {
  const base = dragId ? removeBlock(blocks, dragId) : blocks;
  if (targetId === null) return { parentId: null, index: base.length };
  if (targetId === dragId) return null;
  const target = findBlock(base, targetId);
  if (!target) return null;
  if (zone === "inside" && isParent(target))
    return { parentId: target.id, index: target.children.length };
  const parent = findParent(base, targetId);
  const siblings = parent ? parent.children : base;
  const index = siblings.findIndex((b) => b.id === targetId);
  return {
    parentId: parent?.id ?? null,
    index: zone === "before" ? index : index + 1,
  };
}
