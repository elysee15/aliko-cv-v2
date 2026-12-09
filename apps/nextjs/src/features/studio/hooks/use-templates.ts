"use client";

import { useRouter } from "next/navigation";
import { useLiveQuery } from "@tanstack/react-db";

import { toast } from "@aliko/ui/toast";

import { useMounted } from "~/shared/hooks/use-mounted";
import { newTemplate, templateCollection } from "../models/store";

/** shortcut: liste locale seulement ; modèles de base et « Appliquer à un CV » viennent avec le lot 03. */
export function useTemplates() {
  const router = useRouter();
  const mounted = useMounted();
  const { data, isReady } = useLiveQuery((q) =>
    q.from({ t: templateCollection }).orderBy(({ t }) => t.updatedAt, "desc"),
  );

  async function create() {
    const template = newTemplate();
    try {
      await templateCollection.insert(template).when("settled");
      router.push(`/studio/${template.id}`);
    } catch {
      toast.error(
        "Création impossible : le stockage de l’appareil a refusé l’enregistrement.",
      );
    }
  }

  return { templates: data, loading: !mounted || !isReady, create };
}
