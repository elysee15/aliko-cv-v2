"use client";

import { useEffect } from "react";
import { eq, useLiveQuery } from "@tanstack/react-db";

import { renderTemplate } from "~/studio/render";
import { isPreviewSet } from "~/studio/samples";
import { templateCollection } from "~/studio/store";
import { useMounted } from "~/studio/use-mounted";
import { useResume } from "./canvas";
import { StudioMessage } from "./studio-message";

/** Même `renderTemplate` que le canevas : le PDF est l'aperçu, sans l'éditeur. */
export function PrintView(props: { templateId: string; set: string | undefined }) {
  const mounted = useMounted();
  const { data, isReady } = useLiveQuery(
    (q) => q.from({ t: templateCollection }).where(({ t }) => eq(t.id, props.templateId)),
  );
  const { resume } = useResume(isPreviewSet(props.set) ? props.set : "sample");
  const template = data[0];
  const ready = mounted && isReady && Boolean(template);

  useEffect(() => {
    if (!ready) return;
    void document.fonts.ready.then(() => window.print());
  }, [ready]);

  if (!mounted || !isReady) return null;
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
