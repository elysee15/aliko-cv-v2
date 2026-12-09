"use client";

import { useEffect, useRef, useState } from "react";
import { Download, TriangleAlert, Upload } from "lucide-react";

import type { Resume } from "@aliko/validators/studio";
import { Button } from "@aliko/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@aliko/ui/select";

import type { DropHint } from "../hooks/use-canvas-drop";
import type { Doc } from "../hooks/use-template-doc";
import type { DragPayload } from "../models/drag";
import type { PreviewSet } from "../models/samples";
import type { DropZone } from "../utils/drop";
import { useCanvasDrop } from "../hooks/use-canvas-drop";
import { useResume } from "../hooks/use-resume";
import { useResumeFile } from "../hooks/use-resume-file";
import { A4, renderTemplate } from "../utils/render";
import { isPreviewSet, PREVIEW_SETS } from "../models/samples";

export function Canvas(props: {
  templateId: string;
  doc: Doc;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  previewSet: PreviewSet;
  onPreviewSetChange: (set: PreviewSet) => void;
  onDrop: (payload: DragPayload, targetId: string | null, zone: DropZone) => void;
}) {
  const { resume, imported } = useResume(props.previewSet);
  const { hint, ...dropHandlers } = useCanvasDrop(props.doc.blocks, props.onDrop);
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
    <section
      className="bg-muted flex min-w-0 flex-1 flex-col"
      aria-label="Page A4"
    >
      <div className="bg-background flex h-12 shrink-0 items-center gap-2 border-b px-3">
        <Select
          value={props.previewSet}
          onValueChange={(v) => isPreviewSet(v) && props.onPreviewSetChange(v)}
        >
          <SelectTrigger
            inputSize="sm"
            className="w-52"
            aria-label="Jeu d’aperçu"
          >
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
        {props.previewSet === "mine" && (
          <ResumeFileActions resume={imported ? resume : null} />
        )}
        {overflow && (
          <p
            role="status"
            className="text-destructive ml-auto flex items-center gap-1.5 text-xs font-medium"
          >
            <TriangleAlert className="size-4" />
            Débordement : le contenu dépasse la page A4
          </p>
        )}
      </div>
      <div
        className="min-h-0 flex-1 overflow-auto p-8"
        {...dropHandlers}
        onClick={(e) => {
          const el = (e.target as HTMLElement).closest<HTMLElement>(
            "[data-block-id]",
          );
          props.onSelect(el?.dataset.blockId ?? null);
        }}
      >
        {props.previewSet === "mine" && !imported && (
          <p className="text-muted-foreground mx-auto mb-4 max-w-md text-center text-sm">
            Aucun CV importé : importe ton CV au format JSON pour le voir dans
            ce modèle.
          </p>
        )}
        <div className="studio-canvas relative mx-auto w-fit [zoom:0.8] 2xl:[zoom:1]">
          {props.selectedId && (
            <style>{`.studio-canvas [data-block-id="${CSS.escape(props.selectedId)}"]{outline:2px solid var(--primary);outline-offset:1px}`}</style>
          )}
          <div
            ref={a4Ref}
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 w-px"
            style={{ height: A4.height }}
          />
          <div
            ref={pageRef}
            className="border border-(--document-border) shadow-xs"
          >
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
              Ajoute ton premier bloc depuis le panneau « Ajouter », ou
              glisse-le ici.
            </p>
          )}
        </div>
        {hint && <DropIndicator hint={hint} />}
      </div>
    </section>
  );
}

/** Repère de dépôt, en coordonnées d'écran : hors du canevas zoomé. */
function DropIndicator({ hint }: { hint: DropHint }) {
  const { box, zone, row } = hint;
  const style =
    zone === "inside"
      ? { left: box.left, top: box.top, width: box.width, height: box.height }
      : row
        ? {
            left: zone === "before" ? box.left - 1 : box.left + box.width - 1,
            top: box.top,
            width: 2,
            height: box.height,
          }
        : {
            left: box.left,
            top: zone === "before" ? box.top - 1 : box.top + box.height - 1,
            width: box.width,
            height: 2,
          };
  return (
    <div
      aria-hidden
      className={
        zone === "inside"
          ? "border-primary pointer-events-none fixed z-50 border-2 border-dashed"
          : "bg-primary pointer-events-none fixed z-50"
      }
      style={style}
    />
  );
}

function ResumeFileActions({ resume }: { resume: Resume | null }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const { importFile, exportFile } = useResumeFile(resume);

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
      <Button
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
      >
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
