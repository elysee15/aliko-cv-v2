"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, Printer, Redo2, Undo2 } from "lucide-react";

import type { PageSize, Template } from "@aliko/validators/studio";
import { Button } from "@aliko/ui/button";
import { Input } from "@aliko/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@aliko/ui/select";
import { PAGE_SIZES } from "@aliko/validators/studio";

import type { PageLayout } from "../hooks/use-page-layout";
import type { SaveState } from "../hooks/use-template-doc";
import type { PreviewSet } from "../models/samples";
import { useBlockLibrary } from "../hooks/use-block-library";
import { useEditor } from "../hooks/use-editor";
import { useResume } from "../hooks/use-resume";
import { isPreviewSet, PREVIEW_SETS } from "../models/samples";
import { BLOCK_LABELS } from "../utils/fields";
import { PAGE } from "../utils/page";
import { Canvas } from "./canvas";
import { CommunityPublish } from "./community-publish";
import { LeftPanel } from "./left-panel";
import { ReadabilityPanel } from "./readability-panel";
import { StylePanel } from "./style-panel";

export function Editor({ template }: { template: Template }) {
  const editor = useEditor(template);
  const library = useBlockLibrary();
  const { resume } = useResume(editor.previewSet);
  const [zoom, setZoom] = useState(0.8);
  const [layout, setLayout] = useState<PageLayout>();
  const { doc } = editor;

  return (
    <div className="bg-background flex h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/modeles" aria-label="Retour à l’application">
            <ArrowLeft />
          </Link>
        </Button>
        <NameInput name={doc.name} onCommit={editor.rename} />
        <SaveIndicator state={editor.saveState} onRetry={editor.retry} />
        <div className="flex items-center border-l pl-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Annuler"
            title="Annuler (⌘Z)"
            disabled={!editor.canUndo}
            onClick={editor.undo}
          >
            <Undo2 />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Rétablir"
            title="Rétablir (⇧⌘Z)"
            disabled={!editor.canRedo}
            onClick={editor.redo}
          >
            <Redo2 />
          </Button>
        </div>
        <PreviewSelect
          value={editor.previewSet}
          onChange={editor.setPreviewSet}
        />
        <div className="ml-auto flex items-center gap-1">
          <PageSizeToggle
            value={doc.globals.pageSize}
            onChange={(pageSize) =>
              editor.setGlobals({ ...doc.globals, pageSize })
            }
          />
          <ZoomControl zoom={zoom} onChange={setZoom} />
          <ReadabilityPanel report={editor.readability} />
          <Button variant="outline" size="sm" asChild>
            <a
              href={`/studio/${template.id}/imprimer?jeu=${editor.previewSet}`}
              target="_blank"
              rel="noopener"
            >
              <Printer />
              PDF
            </a>
          </Button>
          <CommunityPublish templateId={template.id} doc={doc} />
          <Button size="sm" onClick={() => void editor.publish()}>
            {template.status === "published"
              ? "Republier pour moi"
              : "Publier pour moi"}
          </Button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <LeftPanel
          blocks={doc.blocks}
          selectedId={editor.selectedId}
          onSelect={editor.select}
          onAdd={editor.addBlock}
          onMove={editor.moveTo}
          library={{
            mine: library.mine,
            shared: library.shared,
            onAdd: editor.addSaved,
            onRemove: (b) => void library.remove(b),
            onToggleShare: (b) => void library.toggleShare(b),
          }}
        />
        <Canvas
          templateId={template.id}
          doc={doc}
          selectedId={editor.selectedId}
          onSelect={editor.select}
          previewSet={editor.previewSet}
          zoom={zoom}
          onLayout={setLayout}
          onDrop={(payload, targetId, zone) =>
            editor.dropAt(payload, targetId, zone, library.find)
          }
        />
        <StylePanel
          doc={doc}
          resume={resume}
          overflows={layout?.overflows ?? {}}
          selected={editor.selected}
          onPatch={editor.patchBlock}
          onDelete={editor.deleteBlock}
          onSave={(block) =>
            void library.save(
              block,
              `${BLOCK_LABELS[block.type]} · ${doc.name}`,
            )
          }
          onGlobals={editor.setGlobals}
        />
      </div>
    </div>
  );
}

const clampZoom = (z: number) =>
  Math.round(Math.min(2, Math.max(0.25, z)) * 100) / 100;

function ZoomControl(props: { zoom: number; onChange: (z: number) => void }) {
  const { zoom, onChange } = props;
  return (
    <div className="flex items-center" role="group" aria-label="Zoom">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Dézoomer"
        disabled={zoom <= 0.25}
        onClick={() => onChange(clampZoom(zoom - 0.1))}
      >
        <Minus />
      </Button>
      <span
        className="w-12 text-center text-xs tabular-nums"
        aria-live="polite"
      >
        {Math.round(zoom * 100)} %
      </span>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Zoomer"
        disabled={zoom >= 2}
        onClick={() => onChange(clampZoom(zoom + 0.1))}
      >
        <Plus />
      </Button>
    </div>
  );
}

function PageSizeToggle(props: {
  value: PageSize;
  onChange: (size: PageSize) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Format de page"
      className="flex rounded-md border p-0.5"
    >
      {PAGE_SIZES.map((size) => (
        <Button
          key={size}
          variant={props.value === size ? "secondary" : "ghost"}
          size="sm"
          className="h-7 px-2 text-xs"
          aria-pressed={props.value === size}
          onClick={() => props.value !== size && props.onChange(size)}
        >
          {PAGE[size].label}
        </Button>
      ))}
    </div>
  );
}

function PreviewSelect(props: {
  value: PreviewSet;
  onChange: (set: PreviewSet) => void;
}) {
  return (
    <div className="flex items-center gap-2 border-l pl-3">
      <span className="text-muted-foreground text-xs">Aperçu avec</span>
      <Select
        value={props.value}
        onValueChange={(v) => isPreviewSet(v) && props.onChange(v)}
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
    </div>
  );
}

function NameInput(props: { name: string; onCommit: (name: string) => void }) {
  const [value, setValue] = useState(props.name);
  // Annuler/Rétablir peut changer le nom : on resynchronise le champ.
  const [synced, setSynced] = useState(props.name);
  if (synced !== props.name) {
    setSynced(props.name);
    setValue(props.name);
  }
  const done = () => {
    const name = value.trim().slice(0, 80);
    if (name && name !== props.name) props.onCommit(name);
    else setValue(props.name);
  };
  return (
    <Input
      inputSize="sm"
      aria-label="Nom du modèle"
      className="w-56"
      value={value}
      maxLength={80}
      onChange={(e) => setValue(e.target.value)}
      onBlur={done}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
    />
  );
}

function SaveIndicator(props: { state: SaveState; onRetry: () => void }) {
  return (
    <div
      aria-live="polite"
      className="text-muted-foreground flex items-center gap-2 text-xs"
    >
      {props.state === "saved" && "Enregistré"}
      {props.state === "error" && (
        <>
          <span className="text-destructive">Enregistrement impossible</span>
          <Button variant="outline" size="sm" onClick={props.onRetry}>
            Réessayer
          </Button>
        </>
      )}
    </div>
  );
}
