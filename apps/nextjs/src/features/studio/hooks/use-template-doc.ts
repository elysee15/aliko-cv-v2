"use client";

import { useCallback, useRef, useState } from "react";

import type { Template } from "@aliko/validators/studio";

import type { History } from "../utils/history";
import { commit, createHistory } from "../utils/history";
import { templateCollection } from "../models/store";

export type Doc = Pick<Template, "name" | "blocks" | "globals">;
export type SaveState = "saved" | "error";

/**
 * Historique annulable du modèle, enregistré à chaque action. L'historique vit
 * aussi dans une ref : l'action calcule l'état suivant et l'enregistre dans le
 * même geste, sans effet de synchronisation.
 */
export function useTemplateDoc(template: Template) {
  const [history, setHistory] = useState<History<Doc>>(() =>
    createHistory({
      name: template.name,
      blocks: template.blocks,
      globals: template.globals,
    }),
  );
  const historyRef = useRef(history);
  const [saveState, setSaveState] = useState<SaveState>("saved");

  const persist = useCallback(
    (next: Doc) => {
      try {
        const tx = templateCollection.update(template.id, (draft) => {
          draft.name = next.name;
          draft.blocks = next.blocks;
          draft.globals = next.globals;
          draft.updatedAt = Date.now();
        });
        tx.when("settled").then(
          () => setSaveState("saved"),
          () => setSaveState("error"),
        );
      } catch {
        // Le travail reste dans l'historique en mémoire : « Réessayer » le renvoie.
        setSaveState("error");
      }
    },
    [template.id],
  );

  const update = useCallback(
    (fn: (h: History<Doc>) => History<Doc>) => {
      const next = fn(historyRef.current);
      if (next === historyRef.current) return;
      historyRef.current = next;
      setHistory(next);
      persist(next.present);
    },
    [persist],
  );

  const change = useCallback(
    (fn: (d: Doc) => Doc) => update((h) => commit(h, fn(h.present))),
    [update],
  );

  return {
    doc: history.present,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    saveState,
    update,
    change,
    retry: () => persist(historyRef.current.present),
  };
}
