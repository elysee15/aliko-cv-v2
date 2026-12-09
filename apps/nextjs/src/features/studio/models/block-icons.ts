import type { LucideIcon } from "lucide-react";
import { Columns2, Heading, Minus, Repeat, Type } from "lucide-react";

import type { BlockType } from "@aliko/validators/studio";

export const ICONS: Record<BlockType, LucideIcon> = {
  text: Type,
  heading: Heading,
  repeater: Repeat,
  container: Columns2,
  divider: Minus,
};
