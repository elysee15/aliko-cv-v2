import type {
  Block,
  BlockStyle,
  CollectionKey,
  ParentBlock,
  RepeaterBlock,
} from "@aliko/validators/studio";

/** Ce qu'un réglage peut changer sur un bloc ; jamais son id, son type ni ses enfants. */
export interface BlockPatch {
  style?: BlockStyle;
  field?: string;
  collection?: CollectionKey;
  order?: RepeaterBlock["order"];
  overflow?: RepeaterBlock["overflow"];
  hideEmpty?: boolean;
}

/** Opérations immuables sur l'arbre de blocs d'un modèle. */

export const isParent = (block: Block): block is ParentBlock =>
  block.type === "container" || block.type === "repeater";

export function findBlock(blocks: Block[], id: string): Block | null {
  for (const block of blocks) {
    if (block.id === id) return block;
    if (isParent(block)) {
      const found = findBlock(block.children, id);
      if (found) return found;
    }
  }
  return null;
}

/** Le parent direct, ou `null` pour un bloc à la racine (ou introuvable). */
export function findParent(blocks: Block[], id: string): ParentBlock | null {
  for (const block of blocks) {
    if (!isParent(block)) continue;
    if (block.children.some((child) => child.id === id)) return block;
    const found = findParent(block.children, id);
    if (found) return found;
  }
  return null;
}

/** Les répéteurs qui entourent un bloc, du plus proche au plus lointain. */
export function enclosingRepeaters(blocks: Block[], id: string): ParentBlock[] {
  const chain: ParentBlock[] = [];
  let parent = findParent(blocks, id);
  while (parent) {
    if (parent.type === "repeater") chain.push(parent);
    parent = findParent(blocks, parent.id);
  }
  return chain;
}

function mapChildren(
  blocks: Block[],
  parentId: string | null,
  fn: (children: Block[]) => Block[],
): Block[] {
  if (parentId === null) return fn(blocks);
  return blocks.map((block) => {
    if (!isParent(block)) return block;
    if (block.id === parentId)
      return { ...block, children: fn(block.children) };
    return { ...block, children: mapChildren(block.children, parentId, fn) };
  });
}

export function insertBlock(
  blocks: Block[],
  parentId: string | null,
  index: number,
  block: Block,
): Block[] {
  return mapChildren(blocks, parentId, (children) => [
    ...children.slice(0, index),
    block,
    ...children.slice(index),
  ]);
}

export function removeBlock(blocks: Block[], id: string): Block[] {
  return blocks
    .filter((block) => block.id !== id)
    .map((block) =>
      isParent(block)
        ? { ...block, children: removeBlock(block.children, id) }
        : block,
    );
}

export function updateBlock(
  blocks: Block[],
  id: string,
  patch: BlockPatch,
): Block[] {
  return blocks.map((block) => {
    if (block.id === id) return { ...block, ...patch } as Block;
    if (isParent(block))
      return { ...block, children: updateBlock(block.children, id, patch) };
    return block;
  });
}

/** `index` se lit dans la liste de destination *après* retrait du bloc. */
export function moveBlock(
  blocks: Block[],
  id: string,
  parentId: string | null,
  index: number,
): Block[] {
  const block = findBlock(blocks, id);
  if (!block) return blocks;
  if (parentId !== null && (parentId === id || findBlock([block], parentId)))
    return blocks;
  return insertBlock(removeBlock(blocks, id), parentId, index, block);
}

/** Copie d'un bloc et de ses enfants avec des ids neufs : un bloc réutilisé n'entre jamais en collision. */
export function cloneBlock(block: Block): Block {
  const id = crypto.randomUUID().slice(0, 8);
  if (!isParent(block)) return { ...block, id };
  return { ...block, id, children: block.children.map(cloneBlock) };
}
