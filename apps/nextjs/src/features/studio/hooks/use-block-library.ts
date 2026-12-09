"use client";

import { useLiveQuery } from "@tanstack/react-db";

import type { Block, SavedBlock } from "@aliko/validators/studio";
import { toast } from "@aliko/ui/toast";

import { EXAMPLE_BLOCKS } from "../models/examples";
import { savedBlockCollection } from "../models/store";

const REFUSED = "le stockage de l’appareil a refusé l’enregistrement.";

/** « Mes blocs » et les blocs partagés avec la communauté, exemples compris. */
export function useBlockLibrary() {
  const { data } = useLiveQuery((q) =>
    q
      .from({ b: savedBlockCollection })
      .orderBy(({ b }) => b.updatedAt, "desc"),
  );

  async function save(block: Block, name: string) {
    try {
      await savedBlockCollection
        .insert({
          id: crypto.randomUUID(),
          name: name.trim().slice(0, 60) || "Mon bloc",
          block: structuredClone(block),
          updatedAt: Date.now(),
        })
        .when("settled");
      toast.success("Bloc enregistré dans « Mes blocs »");
    } catch {
      toast.error(`Enregistrement impossible : ${REFUSED}`);
    }
  }

  async function remove(saved: SavedBlock) {
    try {
      await savedBlockCollection.delete(saved.id).when("settled");
      toast.success("Bloc supprimé", {
        action: {
          label: "Annuler",
          onClick: () =>
            void savedBlockCollection
              .insert(saved)
              .when("settled").catch(() =>
                toast.error(`Restauration impossible : ${REFUSED}`),
              ),
        },
      });
    } catch {
      toast.error(`Suppression impossible : ${REFUSED}`);
    }
  }

  async function toggleShare(saved: SavedBlock) {
    try {
      await savedBlockCollection
        .update(saved.id, (draft) => {
          draft.sharedAt = draft.sharedAt ? undefined : Date.now();
        })
        .when("settled");
      toast.success(
        saved.sharedAt
          ? "Bloc retiré de la communauté"
          : "Bloc partagé avec la communauté",
      );
    } catch {
      toast.error(`Partage impossible : ${REFUSED}`);
    }
  }

  const shared = [
    ...data.filter((b) => b.sharedAt !== undefined),
    ...EXAMPLE_BLOCKS,
  ];

  return {
    mine: data,
    shared,
    find: (id: string) =>
      [...data, ...EXAMPLE_BLOCKS].find((b) => b.id === id),
    save,
    remove,
    toggleShare,
  };
}
