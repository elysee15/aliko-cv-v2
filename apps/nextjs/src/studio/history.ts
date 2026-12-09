/** Pile de snapshots : TanStack DB n'a pas d'annulation. */
export interface History<T> {
  past: T[];
  present: T;
  future: T[];
}

export const createHistory = <T>(present: T): History<T> => ({
  past: [],
  present,
  future: [],
});

export const commit = <T>(h: History<T>, next: T, limit = 100): History<T> => ({
  past: [...h.past, h.present].slice(-limit),
  present: next,
  future: [],
});

export function undo<T>(h: History<T>): History<T> {
  const previous = h.past.at(-1);
  if (h.past.length === 0) return h;
  return {
    past: h.past.slice(0, -1),
    present: previous as T,
    future: [h.present, ...h.future],
  };
}

export function redo<T>(h: History<T>): History<T> {
  const [next, ...future] = h.future;
  if (h.future.length === 0) return h;
  return { past: [...h.past, h.present], present: next as T, future };
}
