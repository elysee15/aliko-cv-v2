"use client";

import type { DragEvent } from "react";
import { useState } from "react";

import type { Block } from "@aliko/validators/studio";

import type { DragPayload } from "../models/drag";
import type { Box, DropZone } from "../utils/drop";
import { DRAG_TYPE, DragPayloadSchema } from "../models/drag";
import { dropZone } from "../utils/drop";
import { findBlock, findParent, isParent } from "../utils/tree";

export interface DropHint {
  targetId: string;
  box: Box;
  zone: DropZone;
  row: boolean;
}

/** Ce qui vient d'ailleurs (fichier, texte, autre onglet) n'est jamais accepté. */
function readPayload(e: DragEvent): DragPayload | null {
  try {
    const parsed = DragPayloadSchema.safeParse(
      JSON.parse(e.dataTransfer.getData(DRAG_TYPE)),
    );
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function startDrag(e: DragEvent, payload: DragPayload) {
  e.dataTransfer.setData(DRAG_TYPE, JSON.stringify(payload));
  e.dataTransfer.effectAllowed = payload.kind === "move" ? "move" : "copy";
}

/** Glisser-déposer natif sur la page A4 : le bloc survolé et le côté visé donnent la place. */
export function useCanvasDrop(
  blocks: Block[],
  onDrop: (payload: DragPayload, targetId: string | null, zone: DropZone) => void,
) {
  const [hint, setHint] = useState<DropHint | null>(null);

  function locate(e: DragEvent) {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-block-id]");
    const id = el?.dataset.blockId;
    const block = id ? findBlock(blocks, id) : null;
    if (!el || !block) return { targetId: null, zone: "after" as const, hint: null };
    const parent = findParent(blocks, block.id);
    const row = parent?.type === "container" && parent.style.direction === "row";
    const box = el.getBoundingClientRect();
    const zone = dropZone(box, e.clientX, e.clientY, {
      parent: isParent(block),
      row,
    });
    return {
      targetId: block.id,
      zone,
      hint: { targetId: block.id, box, zone, row },
    };
  }

  return {
    hint,
    onDragStart(e: DragEvent) {
      const id = (e.target as HTMLElement).closest<HTMLElement>(
        "[data-block-id]",
      )?.dataset.blockId;
      if (id) startDrag(e, { kind: "move", id });
    },
    onDragOver(e: DragEvent) {
      if (!e.dataTransfer.types.includes(DRAG_TYPE)) return;
      e.preventDefault();
      const next = locate(e).hint;
      // dragover tire en continu : on ne re-rend que si la cible ou le côté change.
      setHint((prev) =>
        prev?.targetId === next?.targetId && prev?.zone === next?.zone
          ? prev
          : next,
      );
    },
    onDragLeave(e: DragEvent) {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null))
        setHint(null);
    },
    onDrop(e: DragEvent) {
      setHint(null);
      const payload = readPayload(e);
      if (!payload) return;
      e.preventDefault();
      const { targetId, zone } = locate(e);
      onDrop(payload, targetId, zone);
    },
    onDragEnd: () => setHint(null),
  };
}
