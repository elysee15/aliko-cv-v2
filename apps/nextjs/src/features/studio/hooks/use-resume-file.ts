"use client";

import type { Resume } from "@aliko/validators/studio";
import { toast } from "@aliko/ui/toast";
import { ResumeSchema } from "@aliko/validators/studio";

import { EMPTY_RESUME, SAMPLE_RESUME } from "../models/samples";
import { MAIN_RESUME_ID, resumeCollection } from "../models/store";

const MAX_IMPORT_BYTES = 1_000_000;

/** Import (JSON validé, 1 Mo max) et export du CV principal. */
export function useResumeFile(resume: Resume | null) {
  async function importFile(file: File) {
    if (file.size > MAX_IMPORT_BYTES) {
      toast.error("Fichier trop lourd : 1 Mo au maximum.");
      return;
    }
    let raw: unknown;
    try {
      raw = JSON.parse(await file.text());
    } catch {
      toast.error("Ce fichier n’est pas du JSON valide.");
      return;
    }
    const parsed = ResumeSchema.safeParse({
      ...(typeof raw === "object" && raw !== null ? raw : {}),
      id: MAIN_RESUME_ID,
    });
    if (!parsed.success) {
      toast.error(
        "Ce fichier ne ressemble pas à un CV Aliko : exporte-en un pour voir le format attendu.",
      );
      return;
    }
    try {
      if (resumeCollection.has(MAIN_RESUME_ID))
        resumeCollection.update(MAIN_RESUME_ID, (draft) =>
          Object.assign(draft, parsed.data),
        );
      else resumeCollection.insert(parsed.data);
      toast.success("CV importé.");
    } catch {
      toast.error(
        "Import impossible : le stockage de l’appareil a refusé l’enregistrement.",
      );
    }
  }

  function exportFile() {
    const data = resume ?? {
      ...EMPTY_RESUME,
      basics: { ...SAMPLE_RESUME.basics },
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: "mon-cv.json",
    });
    a.click();
    URL.revokeObjectURL(url);
  }

  return { importFile, exportFile };
}
