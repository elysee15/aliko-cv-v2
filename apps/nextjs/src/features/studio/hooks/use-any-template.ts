"use client";

import { eq, useLiveQuery } from "@tanstack/react-db";

import { findBaseTemplate } from "../models/base-templates";
import { findExampleTemplate } from "../models/examples";
import { communityCollection } from "../models/store";
import { useTemplate } from "./use-template";

/** Le modèle à rendre pour un id : personnel, sinon de base, sinon exemple, sinon de la communauté. */
export function useAnyTemplate(templateId: string) {
  const personal = useTemplate(templateId);
  const { data, isReady } = useLiveQuery((q) =>
    q.from({ c: communityCollection }).where(({ c }) => eq(c.id, templateId)),
  );
  return {
    template:
      personal.template ??
      findBaseTemplate(templateId) ??
      findExampleTemplate(templateId) ??
      data[0] ??
      null,
    ready: personal.ready && isReady,
  };
}
