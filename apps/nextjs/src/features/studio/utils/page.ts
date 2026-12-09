import type {
  PageSize,
  RepeaterBlock,
  RepeaterOverflow,
} from "@aliko/validators/studio";

/** Formats de page imprimables ; les mm sont la vérité, les chaînes servent au CSS. */
export const PAGE: Record<
  PageSize,
  {
    width: string;
    height: string;
    widthMm: number;
    heightMm: number;
    label: string;
  }
> = {
  a4: {
    width: "210mm",
    height: "297mm",
    widthMm: 210,
    heightMm: 297,
    label: "A4",
  },
  letter: {
    width: "215.9mm",
    height: "279.4mm",
    widthMm: 215.9,
    heightMm: 279.4,
    label: "Lettre US",
  },
};

export const PAGE_PADDING_MM = 14;
export const PAGE_PADDING = `${PAGE_PADDING_MM}mm`;

/** Nombre de pages pour un contenu donné ; un arrondi sous-pixel ne crée pas de page. */
export const pageCount = (contentPx: number, windowPx: number): number =>
  Math.max(1, Math.ceil((contentPx - 0.5) / windowPx));

const ONGOING = /auj|présent/i;

/** Mois absolu d'une date libre (« 2021 », « 03/2019 ») ; null si illisible. */
function dateKey(
  value: string | undefined,
  emptyIsOngoing: boolean,
): number | null {
  const text = (value ?? "").trim();
  if (text === "") return emptyIsOngoing ? Infinity : null;
  if (ONGOING.test(text)) return Infinity;
  const last = [...text.matchAll(/(?:(\d{1,2})\/)?(\d{4})/g)].at(-1);
  if (!last) return null;
  return Number(last[2]) * 12 + Number(last[1] ?? 0);
}

/** Récent d'abord ; une date illisible passe après les autres, dans l'ordre du CV. */
function compareKeys(a: (number | null)[], b: (number | null)[]): number {
  for (let i = 0; i < a.length; i++) {
    const x = a[i] ?? null;
    const y = b[i] ?? null;
    if (x === y) continue;
    if (x === null) return 1;
    if (y === null) return -1;
    return y - x;
  }
  return 0;
}

export function orderEntries<T extends Record<string, string | undefined>>(
  items: T[],
  order: RepeaterBlock["order"],
): T[] {
  if (order === "cv") return [...items];
  const keyed = items.map((item) => ({
    item,
    key: [dateKey(item.endDate, true), dateKey(item.startDate, false)],
  }));
  // Array.prototype.sort est stable : les égalités gardent l'ordre du CV.
  return keyed.sort((a, b) => compareKeys(a.key, b.key)).map((k) => k.item);
}

export const limitEntries = <T>(items: T[], overflow: RepeaterOverflow): T[] =>
  overflow.mode === "cut" ? items.slice(0, overflow.max) : items;

/** Entrées dont le bas dépasse la ligne (1px d'arrondi toléré). */
export const entriesPast = (entryBottoms: number[], line: number): number =>
  entryBottoms.filter((bottom) => bottom > line + 1).length;
