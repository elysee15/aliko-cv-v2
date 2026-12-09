import { z } from "zod/v4";

import { BLOCK_TYPES } from "./catalog";

/** Type MIME des glisser-déposer du Studio : rien d'autre n'est accepté sur la page. */
export const DRAG_TYPE = "application/x-aliko-block";

/** Ce que l'on glisse : un bloc du catalogue, un de mes blocs, ou un bloc de la page. */
export const DragPayloadSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("new"), type: z.enum(BLOCK_TYPES) }),
  z.object({ kind: z.literal("saved"), id: z.string().min(1).max(64) }),
  z.object({ kind: z.literal("move"), id: z.string().min(1).max(64) }),
]);
export type DragPayload = z.infer<typeof DragPayloadSchema>;
