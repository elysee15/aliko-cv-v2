"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, Redo2, Undo2 } from "lucide-react";

import type { Template } from "@aliko/validators/studio";
import { Button } from "@aliko/ui/button";
import { Input } from "@aliko/ui/input";

import type { SaveState } from "../hooks/use-template-doc";
import { useBlockLibrary } from "../hooks/use-block-library";
import { useEditor } from "../hooks/use-editor";
import { BLOCK_LABELS } from "../utils/fields";
import { Canvas } from "./canvas";
import { CommunityPublish } from "./community-publish";
import { LeftPanel } from "./left-panel";
import { ReadabilityPanel } from "./readability-panel";
import { StylePanel } from "./style-panel";

export function Editor({ template }: { template: Template }) {
  const editor = useEditor(template);
  const library = useBlockLibrary();
  const { doc } = editor;

  return (
    <div className="bg-background flex h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/modeles">
            <ArrowLeft />
            Retour à l’application
          </Link>
        </Button>
        <NameInput name={doc.name} onCommit={editor.rename} />
        <SaveIndicator state={editor.saveState} onRetry={editor.retry} />
        <div className="ml-auto flex items-center gap-1">
          <ReadabilityPanel report={editor.readability} />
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
          onPreviewSetChange={editor.setPreviewSet}
          onDrop={(payload, targetId, zone) =>
            editor.dropAt(payload, targetId, zone, library.find)
          }
        />
        <StylePanel
          doc={doc}
          selected={editor.selected}
          onPatch={editor.patchBlock}
          onDelete={editor.deleteBlock}
          onSave={(block) =>
            void library.save(block, `${BLOCK_LABELS[block.type]} · ${doc.name}`)
          }
          onGlobals={editor.setGlobals}
        />
      </div>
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
