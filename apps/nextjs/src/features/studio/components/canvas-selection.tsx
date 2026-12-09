"use client";

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";

interface Spot {
  left: number;
  top: number;
}

/** La première copie du bloc visible dans une fenêtre de page, en coordonnées non zoomées. */
function locate(root: HTMLElement, id: string, zoom: number): Spot | null {
  const origin = root.getBoundingClientRect();
  const selector = `[data-page-window] [data-block-id="${CSS.escape(id)}"]:not([data-generated])`;
  for (const el of root.querySelectorAll<HTMLElement>(selector)) {
    const win = el.closest("[data-page-window]")?.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    if (!win || box.bottom <= win.top + 1 || box.top >= win.bottom - 1)
      continue;
    return {
      left: (box.left - origin.left) / zoom,
      top: (Math.max(box.top, win.top) - origin.top) / zoom,
    };
  }
  return null;
}

/** Puce « nom · type » posée au-dessus du bloc sélectionné. */
export function SelectionLabel(props: {
  rootRef: RefObject<HTMLElement | null>;
  selectedId: string;
  label: string;
  zoom: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const { rootRef, selectedId, zoom } = props;

  // Sans dépendances : le bloc bouge à chaque édition. Écriture DOM directe, aucun re-rendu.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const chip = ref.current;
    if (!chip) return;
    const spot = root ? locate(root, selectedId, zoom) : null;
    chip.hidden = !spot;
    if (spot) {
      chip.style.left = `${spot.left}px`;
      chip.style.top = `${spot.top - 2}px`;
    }
  });

  return (
    <span
      ref={ref}
      hidden
      aria-hidden
      className="bg-primary text-primary-foreground pointer-events-none absolute z-10 -translate-y-full rounded-t-sm px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap"
    >
      {props.label}
    </span>
  );
}
