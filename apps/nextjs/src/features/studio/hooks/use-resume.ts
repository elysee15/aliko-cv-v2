"use client";

import { eq, useLiveQuery } from "@tanstack/react-db";

import type { Resume } from "@aliko/validators/studio";

import type { PreviewSet } from "../models/samples";
import { EMPTY_RESUME, LONG_RESUME, SAMPLE_RESUME } from "../models/samples";
import { MAIN_RESUME_ID, resumeCollection } from "../models/store";

/** Le CV d'un jeu d'aperçu ; « mon CV » retombe sur un CV vide tant qu'aucun n'est importé. */
export function useResume(set: PreviewSet): {
  resume: Resume;
  imported: boolean;
} {
  const { data } = useLiveQuery((q) =>
    q.from({ r: resumeCollection }).where(({ r }) => eq(r.id, MAIN_RESUME_ID)),
  );
  const mine = data[0];
  if (set === "sample") return { resume: SAMPLE_RESUME, imported: false };
  if (set === "long") return { resume: LONG_RESUME, imported: false };
  return { resume: mine ?? EMPTY_RESUME, imported: Boolean(mine) };
}
