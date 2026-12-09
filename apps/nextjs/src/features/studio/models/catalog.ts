import type { BlockType } from "@aliko/validators/studio";

import type { Tier } from "~/features/entitlements";

/** Blocs du catalogue « Ajouter », dans l'ordre affiché, avec leur niveau d'accès. */
export const CATALOG: { type: BlockType; tier: Tier }[] = [
  { type: "text", tier: "free" },
  { type: "heading", tier: "free" },
  { type: "repeater", tier: "free" },
  { type: "divider", tier: "free" },
  { type: "container", tier: "pro" },
];

export const BLOCK_TYPES = [
  "text",
  "heading",
  "repeater",
  "divider",
  "container",
] as const satisfies readonly BlockType[];

export const tierOf = (type: BlockType): Tier =>
  CATALOG.find((c) => c.type === type)?.tier ?? "free";
