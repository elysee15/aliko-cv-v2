"use client";

import type { Resume } from "@aliko/validators/studio";
import { useEffect, useRef, useState } from "react";
import { eq, useLiveQuery } from "@tanstack/react-db";
import { Download, TriangleAlert, Upload } from "lucide-react";

import { ResumeSchema } from "@aliko/validators/studio";
import { Button } from "@aliko/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@aliko/ui/select";
import { toast } from "@aliko/ui/toast";

import type { PreviewSet } from "~/studio/samples";
import { A4, renderTemplate } from "~/studio/render";
import {
  EMPTY_RESUME,
  isPreviewSet,
  LONG_RESUME,
  PREVIEW_SETS,
  SAMPLE_RESUME,
} from "~/studio/samples";
import { MAIN_RESUME_ID, resumeCollection } from "~/studio/store";
import type { Doc } from "./use-template-doc";

const MAX_IMPORT_BYTES = 1_000_000;

/** Le CV d'un jeu d'aperçu ; « mon CV » retombe sur un CV vide tant qu'aucun n'est importé. */
export function useResume(set: PreviewSet): { resume: Resume; imported: boolean } {
  const { data } = useLiveQuery(
    (q) =>
      q.from({ r: resumeCollection }).where(({ r }) => eq(r.id, MAIN_RESUME_ID)),
  );
  const mine = data[0];
  if (set === "sample") return { resume: SAMPLE_RESUME, imported: false };
  if (set === "long") return { resume: LONG_RESUME, imported: false };
  return { resume: mine ?? EMPTY_RESUME, imported: Boolean(mine) };
}

export function Canvas(props: {
  templateId: string;
  doc: Doc;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  previewSet: PreviewSet;
  onPreviewSetChange: (set: PreviewSet) => void;
}) {
  const { resume, imported } = useResume(props.previewSet);
  const pageRef = useRef<HTMLDivElement>(null);
  const a4Ref = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);

  useEffect(() => {
    const page = pageRef.current;
    const a4 = a4Ref.current;
    if (!page || !a4) return;
    // Repère de 297 mm rendu au même zoom ; clientHeight exclut la bordure du cadre.
    const observer = new ResizeObserver(() =>
      setOverflow(page.clientHeight > a4.offsetHeight + 1),
    );
    observer.observe(page);
    return () => observer.disconnect();
  }, []);

  const empty = props.doc.blocks.length === 0;

  return (
    <section className="bg-muted flex min-w-0 flex-1 flex-col" aria-label="Page A4">
      <div className="bg-background flex h-12 shrink-0 items-center gap-2 border-b px-3">
        <Select
          value={props.previewSet}
          onValueChange={(v) => isPreviewSet(v) && props.onPreviewSetChange(v)}
        >
          <SelectTrigger inputSize="sm" className="w-52" aria-label="Jeu d’aperçu">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(PREVIEW_SETS).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {props.previewSet === "mine" && <ResumeFileActions resume={imported ? resume : null} />}
        {overflow && (
          <p role="status" className="text-destructive ml-auto flex items-center gap-1.5 text-xs font-medium">
            <TriangleAlert className="size-4" />
            Débordement : le contenu dépasse la page A4
          </p>
        )}
      </div>
      <div
        className="min-h-0 flex-1 overflow-auto p-8"
        onClick={(e) => {
          const el = (e.target as HTMLElement).closest<HTMLElement>("[data-block-id]");
          props.onSelect(el?.dataset.blockId ?? null);
        }}
      >
        {props.previewSet === "mine" && !imported && (
          <p className="text-muted-foreground mx-auto mb-4 max-w-md text-center text-sm">
            Aucun CV importé : importe ton CV au format JSON pour le voir dans ce modèle.
          </p>
        )}
        <div className="studio-canvas relative mx-auto w-fit [zoom:0.8] 2xl:[zoom:1]">
          {props.selectedId && (
            <style>{`.studio-canvas [data-block-id="${CSS.escape(props.selectedId)}"]{outline:2px solid var(--primary);outline-offset:1px}`}</style>
          )}
          <div ref={a4Ref} aria-hidden className="pointer-events-none absolute top-0 left-0 w-px" style={{ height: A4.height }} />
          <div ref={pageRef} className="border-(--document-border) border shadow-xs">
            {renderTemplate(props.doc, resume, { mode: "edit" })}
          </div>
          {overflow && (
            <div
              aria-hidden
              className="border-destructive pointer-events-none absolute right-0 left-0 border-t-2 border-dashed"
              style={{ top: A4.height }}
            >
              <span className="bg-destructive text-destructive-foreground absolute right-0 px-1.5 py-0.5 text-[10px] font-semibold uppercase">
                Fin de la page A4
              </span>
            </div>
          )}
          {empty && (
            <p className="text-muted-foreground pointer-events-none absolute inset-x-0 top-1/3 text-center text-sm">
              Ajoute ton premier bloc depuis le panneau « Ajouter ».
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function ResumeFileActions({ resume }: { resume: Resume | null }) {
  const inputRef = useRef<HTMLInputElement>(null);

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
      toast.error("Ce fichier ne ressemble pas à un CV Aliko : exporte-en un pour voir le format attendu.");
      return;
    }
    try {
      if (resumeCollection.has(MAIN_RESUME_ID))
        resumeCollection.update(MAIN_RESUME_ID, (draft) => Object.assign(draft, parsed.data));
      else resumeCollection.insert(parsed.data);
      toast.success("CV importé.");
    } catch {
      toast.error("Import impossible : le stockage de l’appareil a refusé l’enregistrement.");
    }
  }

  function exportFile() {
    const data = resume ?? { ...EMPTY_RESUME, basics: { ...SAMPLE_RESUME.basics } };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "mon-cv.json" });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void importFile(file);
        }}
      />
      <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
        <Upload />
        Importer (JSON)
      </Button>
      <Button variant="ghost" size="sm" onClick={exportFile}>
        <Download />
        {resume ? "Exporter" : "Exemple de format"}
      </Button>
    </>
  );
}
