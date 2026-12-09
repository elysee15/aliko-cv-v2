"use client";

import { Fragment, useEffect, useRef } from "react";
import { Download, Upload } from "lucide-react";

import type { Resume } from "@aliko/validators/studio";
import { Button } from "@aliko/ui/button";

import type { DropHint } from "../hooks/use-canvas-drop";
import type { PageLayout } from "../hooks/use-page-layout";
import type { Doc } from "../hooks/use-template-doc";
import type { DragPayload } from "../models/drag";
import type { PreviewSet } from "../models/samples";
import type { DropZone } from "../utils/drop";
import { useCanvasDrop } from "../hooks/use-canvas-drop";
import { usePageLayout } from "../hooks/use-page-layout";
import { useResume } from "../hooks/use-resume";
import { useResumeFile } from "../hooks/use-resume-file";
import { BLOCK_LABELS, blockName, COLLECTION_LABELS } from "../utils/fields";
import { PAGE, PAGE_PADDING } from "../utils/page";
import { renderContent } from "../utils/render";
import { findBlock } from "../utils/tree";
import { Ruler } from "./canvas-ruler";
import { SelectionLabel } from "./canvas-selection";

const RULER = 16;

export function Canvas(props: {
  templateId: string;
  doc: Doc;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  previewSet: PreviewSet;
  zoom: number;
  onLayout: (layout: PageLayout) => void;
  onDrop: (
    payload: DragPayload,
    targetId: string | null,
    zone: DropZone,
  ) => void;
}) {
  const { resume, imported } = useResume(props.previewSet);
  const { hint, ...dropHandlers } = useCanvasDrop(
    props.doc.blocks,
    props.onDrop,
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const { pageSize } = props.doc.globals;
  const layout = usePageLayout(measureRef, pageSize);
  const { onLayout } = props;
  useEffect(() => onLayout(layout), [layout, onLayout]);

  const page = PAGE[pageSize];
  const content = renderContent(props.doc, resume, { mode: "edit" });
  const selected = props.selectedId
    ? findBlock(props.doc.blocks, props.selectedId)
    : null;

  return (
    <section
      className="bg-muted flex min-w-0 flex-1 flex-col"
      aria-label={`Page ${page.label}`}
    >
      {props.previewSet === "mine" && (
        <div className="bg-background flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <ResumeFileActions resume={imported ? resume : null} />
        </div>
      )}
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
        <div
          ref={rootRef}
          className="studio-canvas relative mx-auto w-fit"
          style={{ zoom: props.zoom }}
        >
          {props.selectedId && <SelectionStyle id={props.selectedId} />}
          <div
            ref={measureRef}
            aria-hidden
            inert
            className="pointer-events-none invisible absolute top-0 left-0"
          >
            {content}
          </div>
          <div style={{ paddingLeft: RULER }}>
            <Ruler axis="x" lengthMm={page.widthMm} />
          </div>
          {Array.from({ length: layout.pages }, (_, k) => (
            <Fragment key={k}>
              {k > 0 && <PageBreak n={k + 1} />}
              <div className="flex" aria-hidden={k > 0 || undefined}>
                <Ruler axis="y" lengthMm={page.heightMm} />
                <PageSheet width={page.width} windowPx={layout.windowPx} k={k}>
                  {content}
                </PageSheet>
              </div>
            </Fragment>
          ))}
          <OverflowPills
            layout={layout}
            doc={props.doc}
            top={`calc(${RULER}px + ${page.height})`}
          />
          {selected && props.selectedId && (
            <SelectionLabel
              rootRef={rootRef}
              selectedId={props.selectedId}
              zoom={props.zoom}
              label={`${blockName(selected)} · ${BLOCK_LABELS[selected.type]}`}
            />
          )}
          {props.doc.blocks.length === 0 && (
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

/** Contour du bloc choisi ; ses copies répétées en pointillé neutre. */
function SelectionStyle({ id }: { id: string }) {
  const sel = `.studio-canvas [data-block-id="${CSS.escape(id)}"]`;
  return (
    <style>{`${sel}{outline:2px solid var(--primary);outline-offset:1px}${sel}[data-generated]{outline-style:dashed;outline-color:var(--border)}`}</style>
  );
}

/** Une feuille = une fenêtre de la hauteur utile sur le même flux, décalée de k pages. */
function PageSheet(props: {
  width: string;
  windowPx: number;
  k: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className="shadow-xs"
      style={{
        width: props.width,
        padding: PAGE_PADDING,
        boxSizing: "border-box",
        background: "var(--document)",
        // Contour plutôt que bordure : ne prend aucune place, la page garde sa taille exacte.
        outline: "1px solid var(--document-border)",
      }}
    >
      <div
        data-page-window=""
        className="overflow-hidden"
        style={{ height: props.windowPx }}
      >
        <div
          style={{ transform: `translateY(${-props.k * props.windowPx}px)` }}
        >
          {props.children}
        </div>
      </div>
    </div>
  );
}

function PageBreak({ n }: { n: number }) {
  return (
    <div
      className="relative flex h-8 items-center"
      style={{ paddingLeft: RULER }}
    >
      <div className="border-border w-full border-t border-dashed" />
      <span className="bg-muted text-muted-foreground absolute left-1/2 -translate-x-1/2 px-2 text-[10px] font-semibold tracking-wide uppercase tabular-nums">
        Page {n}
      </span>
    </div>
  );
}

/** « Réduire l'espacement » insuffisant : signalé sur le bord bas de la page 1. */
function OverflowPills(props: { layout: PageLayout; doc: Doc; top: string }) {
  const entries = Object.entries(props.layout.overflows).flatMap(([id, n]) => {
    const block = findBlock(props.doc.blocks, id);
    return block?.type === "repeater" ? [{ id, n, block }] : [];
  });
  if (entries.length === 0) return null;
  return (
    <div
      role="status"
      className="pointer-events-none absolute right-0 flex -translate-y-1/2 flex-col items-center gap-1"
      style={{ top: props.top, left: RULER }}
    >
      {entries.map(({ id, n, block }) => (
        <span
          key={id}
          className="bg-destructive text-destructive-foreground rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums"
        >
          Déborde de la page · {n}{" "}
          {COLLECTION_LABELS[block.collection].toLowerCase()} coupée(s)
        </span>
      ))}
    </div>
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
