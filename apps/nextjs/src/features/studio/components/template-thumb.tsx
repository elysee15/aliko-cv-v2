import type { Template } from "@aliko/validators/studio";

import { SAMPLE_RESUME } from "../models/samples";
import { renderTemplate } from "../utils/render";

/** Vignette A4 d'un modèle, rendue avec les données d'exemple (même moteur que le PDF). */
export function TemplateThumb(props: {
  template: Pick<Template, "blocks" | "globals">;
}) {
  return (
    <div
      aria-hidden
      className="aspect-[210/297] w-full overflow-hidden border-b bg-(--document)"
    >
      <div className="pointer-events-none origin-top-left [zoom:0.3]">
        {renderTemplate(props.template, SAMPLE_RESUME, { mode: "print" })}
      </div>
    </div>
  );
}
