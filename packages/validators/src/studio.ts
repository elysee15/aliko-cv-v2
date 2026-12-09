import { z } from "zod/v4";

/**
 * Schémas du Studio (lot 09). Un modèle ne contient jamais de texte saisi :
 * un bloc texte porte un *champ* du CV, un répéteur porte une *collection*.
 */

const text = z.string().max(4000).default("");

export const ExperienceSchema = z.object({
  role: text,
  company: text,
  location: text,
  startDate: text,
  endDate: text,
  description: text,
});

export const EducationSchema = z.object({
  degree: text,
  school: text,
  startDate: text,
  endDate: text,
  description: text,
});

export const SkillSchema = z.object({ name: text, level: text });
export const LanguageSchema = z.object({ name: text, level: text });

export const ResumeSchema = z.object({
  id: z.string().min(1),
  basics: z.object({
    fullName: text,
    title: text,
    email: text,
    phone: text,
    location: text,
    website: text,
    summary: text,
  }),
  experiences: z.array(ExperienceSchema).max(100).default([]),
  education: z.array(EducationSchema).max(100).default([]),
  skills: z.array(SkillSchema).max(200).default([]),
  languages: z.array(LanguageSchema).max(50).default([]),
  /** Le modèle avec lequel le CV se compose ; le contenu ne dépend jamais du modèle. */
  templateId: z.string().max(64).optional(),
});

export type Resume = z.infer<typeof ResumeSchema>;
export type ResumeInput = z.input<typeof ResumeSchema>;

export const COLLECTIONS = [
  "experiences",
  "education",
  "skills",
  "languages",
] as const;
export const CollectionKey = z.enum(COLLECTIONS);
export type CollectionKey = z.infer<typeof CollectionKey>;

/** Polices de la charte (Plus Jakarta Sans seule) ; aucune police ne s'importe en v1. */
export const FONTS = ["jakarta"] as const;
export const FontKey = z.enum(FONTS);
export type FontKey = z.infer<typeof FontKey>;

const px = z.number().min(0).max(96);

export const BlockStyleSchema = z.object({
  direction: z.enum(["column", "row"]).optional(),
  align: z.enum(["start", "center", "end", "stretch"]).optional(),
  justify: z.enum(["start", "center", "end", "between"]).optional(),
  wrap: z.boolean().optional(),
  gap: px.optional(),
  paddingX: px.optional(),
  paddingY: px.optional(),
  marginBottom: px.optional(),
  width: z.enum(["auto", "full", "1/3", "1/2", "2/3"]).optional(),
  font: z.enum(["heading", "body"]).optional(),
  fontSize: z.number().min(6).max(48).optional(),
  fontWeight: z.enum(["400", "500", "600", "700"]).optional(),
  italic: z.boolean().optional(),
  uppercase: z.boolean().optional(),
  textAlign: z.enum(["left", "center", "right"]).optional(),
  color: z.enum(["text", "muted", "accent"]).optional(),
  background: z.enum(["none", "muted", "accent"]).optional(),
  border: z.enum(["none", "bottom", "top", "left", "all"]).optional(),
});
export type BlockStyle = z.infer<typeof BlockStyleSchema>;

interface BlockBase {
  id: string;
  style: BlockStyle;
}
/** `field` vide = bloc pas encore lié (signalé dans le Studio, rien à l'impression). */
export interface TextBlock extends BlockBase {
  type: "text";
  field: string;
}
export interface HeadingBlock extends BlockBase {
  type: "heading";
  collection: CollectionKey;
}
export interface DividerBlock extends BlockBase {
  type: "divider";
}
export interface ContainerBlock extends BlockBase {
  type: "container";
  children: Block[];
}
export interface RepeaterBlock extends BlockBase {
  type: "repeater";
  collection: CollectionKey;
  children: Block[];
}
export type Block =
  | TextBlock
  | HeadingBlock
  | DividerBlock
  | ContainerBlock
  | RepeaterBlock;
export type BlockType = Block["type"];
export type ParentBlock = ContainerBlock | RepeaterBlock;

const id = z.string().min(1).max(64);
const style = BlockStyleSchema.default({});

export const BlockSchema: z.ZodType<Block> = z.lazy(() =>
  z.discriminatedUnion("type", [
    z.object({ type: z.literal("text"), id, style, field: z.string().max(64) }),
    z.object({ type: z.literal("heading"), id, style, collection: CollectionKey }),
    z.object({ type: z.literal("divider"), id, style }),
    z.object({
      type: z.literal("container"),
      id,
      style,
      children: z.array(BlockSchema).max(200),
    }),
    z.object({
      type: z.literal("repeater"),
      id,
      style,
      collection: CollectionKey,
      children: z.array(BlockSchema).max(200),
    }),
  ]),
) as z.ZodType<Block>;

export const TemplateGlobalsSchema = z.object({
  /** Hex, pas un token : c'est un choix du créateur, imprimé tel quel dans le CV. */
  accent: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .default("#1f7a4d"),
  headingFont: FontKey.default("jakarta"),
  bodyFont: FontKey.default("jakarta"),
  /** Taille du corps en pt. */
  baseSize: z.number().min(7).max(14).default(10),
  /** Multiplicateur appliqué à tous les espacements. */
  spacing: z.number().min(0.5).max(2).default(1),
});
export type TemplateGlobals = z.infer<typeof TemplateGlobalsSchema>;

export const TemplateSchema = z.object({
  id,
  name: z.string().trim().min(1).max(80),
  status: z.enum(["draft", "published"]),
  updatedAt: z.number(),
  globals: TemplateGlobalsSchema.default(TemplateGlobalsSchema.parse({})),
  blocks: z.array(BlockSchema).max(500).default([]),
});
export type Template = z.infer<typeof TemplateSchema>;
