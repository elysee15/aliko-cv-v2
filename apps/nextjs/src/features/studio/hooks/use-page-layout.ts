"use client";

import type { RefObject } from "react";
import { useEffect, useState } from "react";

import type { PageSize } from "@aliko/validators/studio";

import { entriesPast, PAGE, PAGE_PADDING_MM, pageCount } from "../utils/page";

export interface PageLayout {
  pages: number;
  /** Hauteur utile d'une page (sans marges), en px CSS non zoomés. */
  windowPx: number;
  /** Répéteurs « réduire l'espacement » : entrées encore hors de la page 1. */
  overflows: Record<string, number>;
}

// Le mm CSS vaut toujours 96/25,4 px : pas besoin de mesurer un repère.
const PX_PER_MM = 96 / 25.4;

const windowOf = (size: PageSize) =>
  (PAGE[size].heightMm - 2 * PAGE_PADDING_MM) * PX_PER_MM;

/** Bas de chaque entrée d'un répéteur, relatif à la racine et dézoomé. */
function entryBottoms(repeater: Element, top: number, scale: number): number[] {
  const bottoms = new Map<string, number>();
  // Enfant direct d'une entrée = petit-enfant du répéteur (enveloppe display: contents).
  for (const el of repeater.querySelectorAll<HTMLElement>(
    ":scope > div > [data-entry]",
  )) {
    const key = el.dataset.entry ?? "";
    const bottom = (el.getBoundingClientRect().bottom - top) / scale;
    bottoms.set(key, Math.max(bottoms.get(key) ?? 0, bottom));
  }
  return [...bottoms.values()];
}

function measure(root: HTMLElement, windowPx: number): PageLayout {
  const rect = root.getBoundingClientRect();
  // Le zoom du canevas s'applique à un ancêtre : offsetHeight ne le voit pas.
  const scale = root.offsetHeight ? rect.height / root.offsetHeight : 1;
  const overflows: Record<string, number> = {};
  for (const rep of root.querySelectorAll<HTMLElement>(
    '[data-repeater][data-overflow-mode="shrink"]',
  )) {
    const n = entriesPast(entryBottoms(rep, rect.top, scale), windowPx);
    if (n > 0 && rep.dataset.blockId) overflows[rep.dataset.blockId] = n;
  }
  return { pages: pageCount(root.offsetHeight, windowPx), windowPx, overflows };
}

// shortcut: JSON compare of a tiny object, fine while overflows stays a few keys.
const same = (a: PageLayout, b: PageLayout) =>
  JSON.stringify(a) === JSON.stringify(b);

/** Pages et débordements, mesurés sur la copie cachée du flux. */
export function usePageLayout(
  measureRef: RefObject<HTMLElement | null>,
  pageSize: PageSize,
): PageLayout {
  const [layout, setLayout] = useState<PageLayout>(() => ({
    pages: 1,
    windowPx: windowOf(pageSize),
    overflows: {},
  }));

  useEffect(() => {
    const root = measureRef.current;
    if (!root) return;
    const update = () => {
      const next = measure(root, windowOf(pageSize));
      setLayout((prev) => (same(prev, next) ? prev : next));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => observer.disconnect();
  }, [measureRef, pageSize]);

  return layout;
}
