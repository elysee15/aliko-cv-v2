"use client";

import { useEffect } from "react";

import { useResume } from "../hooks/use-resume";
import { useAnyTemplate } from "../hooks/use-any-template";
import { PAGE_PADDING } from "../utils/page";
import { renderContent } from "../utils/render";
import { isPreviewSet } from "../models/samples";
import { StudioMessage } from "./studio-message";

/**
 * Même `renderContent` que le canevas : le PDF est l'aperçu, sans l'éditeur.
 * `@page` porte les marges, le navigateur pagine aux mêmes lignes que le canevas.
 */
export function PrintView(props: {
  templateId: string;
  set: string | undefined;
}) {
  const { template, ready } = useAnyTemplate(props.templateId);
  const { resume } = useResume(isPreviewSet(props.set) ? props.set : "sample");
  const printable = ready && Boolean(template);

  useEffect(() => {
    if (!printable) return;
    void document.fonts.ready.then(() => window.print());
  }, [printable]);

  if (!ready) return null;
  if (!template)
    return (
      <StudioMessage
        title="Modèle introuvable"
        body="Ce modèle n’existe pas sur cet appareil."
      />
    );
  const size = template.globals.pageSize === "letter" ? "letter" : "A4";
  return (
    <>
      <style>{`@page{size:${size};margin:${PAGE_PADDING}}html,body{margin:0;background:var(--document)}`}</style>
      {renderContent(template, resume, { mode: "print" })}
    </>
  );
}
