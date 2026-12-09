"use client";

import { eq, useLiveQuery } from "@tanstack/react-db";

import { useMounted } from "~/shared/hooks/use-mounted";
import { templateCollection } from "../models/store";

/** Un modèle du stockage local ; `ready` reste faux tant que le client n'a pas monté. */
export function useTemplate(templateId: string) {
  const mounted = useMounted();
  const { data, isReady, isLoadingError } = useLiveQuery((q) =>
    q.from({ t: templateCollection }).where(({ t }) => eq(t.id, templateId)),
  );

  return {
    template: data[0],
    ready: mounted && isReady,
    failed: isLoadingError,
  };
}
