"use client";

import { useEffect } from "react";

import { useResume } from "../hooks/use-resume";
import { useTemplate } from "../hooks/use-template";
import { renderTemplate } from "../utils/render";
import { findBaseTemplate } from "../models/base-templates";
import { isPreviewSet } from "../models/samples";
import { StudioMessage } from "./studio-message";

/** Même `renderTemplate` que le canevas : le PDF est l'aperçu, sans l'éditeur. */
export function PrintView(props: {
  templateId: string;
  set: string | undefined;
}) {
  const personal = useTemplate(props.templateId);
  const ready = personal.ready;
  const template = personal.template ?? findBaseTemplate(props.templateId);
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
  return (
    <>
      <style>{`@page{size:A4;margin:0}html,body{margin:0;background:var(--document)}`}</style>
      {renderTemplate(template, resume, { mode: "print" })}
    </>
  );
}
