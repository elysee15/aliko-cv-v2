"use client";

import type { BlockType, Template } from "@aliko/validators/studio";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Printer, Redo2, Undo2 } from "lucide-react";

import { Button } from "@aliko/ui/button";
import { Input } from "@aliko/ui/input";
import { toast } from "@aliko/ui/toast";

import type { PreviewSet } from "~/studio/samples";
import type { BlockPatch } from "~/studio/tree";
import { redo, undo } from "~/studio/history";
import { createBlock, templateCollection } from "~/studio/store";
import {
  findBlock,
  findParent,
  insertBlock,
  isParent,
  moveBlock,
  removeBlock,
  updateBlock,
} from "~/studio/tree";
import type { SaveState } from "./use-template-doc";
import { Canvas } from "./canvas";
import { LeftPanel } from "./left-panel";
import { StylePanel } from "./style-panel";
import { useTemplateDoc } from "./use-template-doc";


const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
    target.getAttribute("role") === "combobox");

export function Editor({ template }: { template: Template }) {
  const router = useRouter();
  const { doc, canUndo, canRedo, saveState, update, change, retry } =
    useTemplateDoc(template);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewSet, setPreviewSet] = useState<PreviewSet>("sample");
  const selected = selectedId ? findBlock(doc.blocks, selectedId) : null;

  const patchBlock = (id: string, patch: BlockPatch) =>
    change((d) => ({ ...d, blocks: updateBlock(d.blocks, id, patch) }));
  const deleteBlock = useCallback(
    (id: string) => {
      change((d) => ({ ...d, blocks: removeBlock(d.blocks, id) }));
      setSelectedId(null);
    },
    [change],
  );

  function addBlock(type: BlockType) {
    const block = createBlock(type);
    change((d) => {
      const sel = selectedId ? findBlock(d.blocks, selectedId) : null;
      if (!sel) return { ...d, blocks: [...d.blocks, block] };
      if (isParent(sel))
        return { ...d, blocks: insertBlock(d.blocks, sel.id, sel.children.length, block) };
      const parent = findParent(d.blocks, sel.id);
      const siblings = parent ? parent.children : d.blocks;
      const index = siblings.findIndex((b) => b.id === sel.id) + 1;
      return { ...d, blocks: insertBlock(d.blocks, parent?.id ?? null, index, block) };
    });
    setSelectedId(block.id);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (isTyping(e.target)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        update(e.shiftKey ? redo : undo);
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        update(redo);
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        deleteBlock(selectedId);
      } else if (e.key === "Escape") {
        setSelectedId(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, deleteBlock, update]);

  async function publish() {
    try {
      const tx = templateCollection.update(template.id, (draft) => {
        draft.status = "published";
        draft.updatedAt = Date.now();
      });
      await tx.when("settled");
      toast.success("Modèle publié pour toi", {
        action: {
          label: "Voir mes modèles",
          onClick: () => router.push("/modeles"),
        },
      });
    } catch {
      toast.error("La publication a échoué. Réessaie dans un instant.");
    }
  }

  return (
    <div className="bg-background flex h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/modeles">
            <ArrowLeft />
            Retour à l’application
          </Link>
        </Button>
        <NameInput
          name={doc.name}
          onCommit={(name) => change((d) => ({ ...d, name }))}
        />
        <SaveIndicator state={saveState} onRetry={retry} />
        <div className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Annuler"
            title="Annuler (⌘Z)"
            disabled={!canUndo}
            onClick={() => update(undo)}
          >
            <Undo2 />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Rétablir"
            title="Rétablir (⇧⌘Z)"
            disabled={!canRedo}
            onClick={() => update(redo)}
          >
            <Redo2 />
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a
              href={`/studio/${template.id}/imprimer?jeu=${previewSet}`}
              target="_blank"
              rel="noopener"
            >
              <Printer />
              PDF
            </a>
          </Button>
          <Button size="sm" onClick={() => void publish()}>
            {template.status === "published" ? "Republier pour moi" : "Publier pour moi"}
          </Button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <LeftPanel
          blocks={doc.blocks}
          selectedId={selected?.id ?? null}
          onSelect={setSelectedId}
          onAdd={addBlock}
          onMove={(id, parentId, index) =>
            change((d) => ({ ...d, blocks: moveBlock(d.blocks, id, parentId, index) }))
          }
        />
        <Canvas
          templateId={template.id}
          doc={doc}
          selectedId={selected?.id ?? null}
          onSelect={setSelectedId}
          previewSet={previewSet}
          onPreviewSetChange={setPreviewSet}
        />
        <StylePanel
          doc={doc}
          selected={selected}
          onPatch={patchBlock}
          onDelete={deleteBlock}
          onGlobals={(globals) => change((d) => ({ ...d, globals }))}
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
    <div aria-live="polite" className="text-muted-foreground flex items-center gap-2 text-xs">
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
