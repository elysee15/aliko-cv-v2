"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import type { BlockType, Template } from "@aliko/validators/studio";
import { toast } from "@aliko/ui/toast";

import { useRights } from "~/features/entitlements";
import type { PreviewSet } from "../models/samples";
import type { BlockPatch } from "../utils/tree";
import { tierOf } from "../models/catalog";
import { createBlock, templateCollection } from "../models/store";
import { redo, undo } from "../utils/history";
import { readabilityReport } from "../utils/readability";
import {
  findBlock,
  findParent,
  insertBlock,
  isParent,
  moveBlock,
  removeBlock,
  updateBlock,
} from "../utils/tree";
import { useTemplateDoc } from "./use-template-doc";

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
    target.getAttribute("role") === "combobox");

/** Tout le travail de l'éditeur : sélection, opérations sur les blocs, raccourcis, publication. */
export function useEditor(template: Template) {
  const router = useRouter();
  const rights = useRights();
  const { doc, canUndo, canRedo, saveState, update, change, retry } =
    useTemplateDoc(template);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewSet, setPreviewSet] = useState<PreviewSet>("sample");
  const selected = selectedId ? findBlock(doc.blocks, selectedId) : null;
  const readability = useMemo(() => readabilityReport(doc), [doc]);

  const patchBlock = (id: string, patch: BlockPatch) =>
    change((d) => ({ ...d, blocks: updateBlock(d.blocks, id, patch) }));
  const deleteBlock = useCallback(
    (id: string) => {
      change((d) => ({ ...d, blocks: removeBlock(d.blocks, id) }));
      setSelectedId(null);
    },
    [change],
  );

  function addBlock(type: BlockType) {
    if (!rights.canUseTier(tierOf(type))) {
      rights.limitReached(
        "Bloc réservé à Pro",
        "Ce bloc fait partie de l’offre Pro. Ton modèle reste tel quel.",
      );
      return;
    }
    const block = createBlock(type);
    change((d) => {
      const sel = selectedId ? findBlock(d.blocks, selectedId) : null;
      if (!sel) return { ...d, blocks: [...d.blocks, block] };
      if (isParent(sel))
        return {
          ...d,
          blocks: insertBlock(d.blocks, sel.id, sel.children.length, block),
        };
      const parent = findParent(d.blocks, sel.id);
      const siblings = parent ? parent.children : d.blocks;
      const index = siblings.findIndex((b) => b.id === sel.id) + 1;
      return {
        ...d,
        blocks: insertBlock(d.blocks, parent?.id ?? null, index, block),
      };
    });
    setSelectedId(block.id);
  }

  const moveTo = (id: string, parentId: string | null, index: number) =>
    change((d) => ({ ...d, blocks: moveBlock(d.blocks, id, parentId, index) }));
  const rename = (name: string) => change((d) => ({ ...d, name }));
  const setGlobals = (globals: Template["globals"]) =>
    change((d) => ({ ...d, globals }));

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (isTyping(e.target)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        update(e.shiftKey ? redo : undo);
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        update(redo);
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        deleteBlock(selectedId);
      } else if (e.key === "Escape") {
        setSelectedId(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, deleteBlock, update]);

  async function publish() {
    try {
      const tx = templateCollection.update(template.id, (draft) => {
        draft.status = "published";
        draft.updatedAt = Date.now();
      });
      await tx.when("settled");
      toast.success("Modèle publié pour toi", {
        action: {
          label: "Voir mes modèles",
          onClick: () => router.push("/modeles"),
        },
      });
    } catch {
      toast.error("La publication a échoué. Réessaie dans un instant.");
    }
  }

  return {
    doc,
    selectedId: selected?.id ?? null,
    selected,
    select: setSelectedId,
    previewSet,
    setPreviewSet,
    readability,
    saveState,
    retry,
    canUndo,
    canRedo,
    undo: () => update(undo),
    redo: () => update(redo),
    addBlock,
    patchBlock,
    deleteBlock,
    moveTo,
    rename,
    setGlobals,
    publish,
  };
}
