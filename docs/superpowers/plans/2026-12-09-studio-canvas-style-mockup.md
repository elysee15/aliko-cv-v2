# Studio — canvas & style panel (full mockup) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring the Studio canvas and style panel to the reference mockup: zoom, mm rulers, A4 / Lettre US, real multi-page view, per-repeater overflow rules, sort order, "hide if empty", and an accordion style panel.

**Architecture:** New template data lives in the Zod schema (`@aliko/validators/studio`) with defaults, so stored templates parse unchanged. `utils/render.tsx` stays the single renderer: it gains page size, sorting/cutting/shrinking of repeater entries and hide-if-empty, and splits into `renderContent` (flow, no page padding) + `renderTemplate`. The canvas shows N page sheets, each a clipped window onto the same flow at offset `k × contentHeight`; print uses `@page { size; margin: padding }` on the same flow, so both paginate at the same lines. DOM measurement (one hidden measuring copy) yields page count and per-repeater overflow, lifted to `Editor` so the style panel can show the warning.

**Tech Stack:** Next.js 15, React 19, Tailwind v4, Zod v4, Vitest, shadcn/ui on `radix-ui` (already a dependency of `packages/ui`).

**Spec:** the user's reference screenshot (conversation of 2026-12-09) + `docs/CDC.md` §Studio + design rules in root `AGENTS.md`.

## Global Constraints

- Design system (`AGENTS.md`): white paper, 1px hairlines, no gradients, no translucency/`backdrop-filter`, one filled button per view, Plus Jakarta Sans everywhere — the mockup's monospace micro-labels, gradient background and "Source Serif 4" are **not** reproduced; micro-labels are ≤12px uppercase Plus Jakarta.
- Every value that changes without reload (zoom %, entry counts, ruler labels, page numbers) uses `tabular-nums`.
- Document page uses `--document` / `--document-foreground` / `--document-border` only.
- No new npm dependency. New shadcn components go in `packages/ui` with one subpath export each.
- Files < 800 lines, functions < 50 lines, no `console.log`, no `any`.
- Copy is French, matching the mockup strings verbatim: "Passer à la page suivante", "Réduire l’espacement", "Couper après", "entrées", "Si vide : masquer la section", "Plus récent d’abord", "Lié à", "Changer", "Source", "Ordre", "Si le contenu dépasse", "Lettre US", "A4", "Page 2".
- Done = `bun run typecheck`, `bun run lint`, `bun run format`, and `bun run test` (in `apps/nextjs`) all pass.

## Review Focus

- Templates saved before this change (no `pageSize`, no repeater `order`/`overflow`/`hideEmpty`) must open and render exactly as before → Task 1 test `parses a legacy template with defaults`.
- Dates are free text ("2021", "03/2019", "", "auj.", "Aujourd’hui"): sorting must never throw and keeps unparseable dates in CV order → Task 2 test `keeps unparseable dates in CV order`.
- "Couper après N" with N larger than the entry count, or 0 → Task 2 test `cut clamps to the entry count`; schema min 1.
- Empty collection with `hideEmpty` must hide the matching section heading in print, but stay visible (dimmed placeholder) in the editor so the creator can still select it → Task 3 tests.
- Switching A4 ↔ Lettre US re-measures pages and overflow → Task 4 test `re-measures when page size changes` (hook test with mocked ResizeObserver is overkill; covered by the pure `pageCount` / `entriesPast` tests + a manual check in Task 5 Step "Verify").

---

### Task 1: Schema — page size and repeater rules

**Files:**
- Modify: `packages/validators/src/studio.ts`
- Modify: `apps/nextjs/src/features/studio/utils/tree.ts` (`BlockPatch`)
- Test: `apps/nextjs/src/features/studio/models/schema.test.ts`

**Interfaces:**
- Produces:
  - `TemplateGlobals.pageSize: "a4" | "letter"` (default `"a4"`), `PAGE_SIZES = ["a4","letter"] as const`, `PageSize` type.
  - `RepeaterBlock.order: "cv" | "recent"` (default `"cv"`), `RepeaterBlock.overflow: RepeaterOverflow` (default `{ mode: "flow" }`), `RepeaterBlock.hideEmpty: boolean` (default `true`).
  - `RepeaterOverflow = { mode: "flow" } | { mode: "shrink" } | { mode: "cut"; max: number }` with `max` int 1..100.
  - `BlockPatch` gains optional `order`, `overflow`, `hideEmpty`.

- [ ] **Step 1: Write failing tests** in `schema.test.ts`:
  - `parses a legacy template with defaults` — `TemplateSchema.parse({ id:"t", name:"n", status:"draft", updatedAt:0, blocks:[{ type:"repeater", id:"r", collection:"experiences", children:[] }] })` → `globals.pageSize === "a4"`, block `order === "cv"`, `overflow` equals `{ mode: "flow" }`, `hideEmpty === true`.
  - `rejects a cut overflow without a positive max` — `{ mode:"cut", max:0 }` fails.
- [ ] **Step 2:** `cd apps/nextjs && bun run test models/schema` → FAIL.
- [ ] **Step 3:** Add the fields to the `RepeaterBlock` interface and its `z.object` (with `.default(...)`), `pageSize` to `TemplateGlobalsSchema`, extend `BlockPatch`. Fix any `createBlock` / base-template / example fixtures typecheck flags (they must now include the new repeater fields, or build through the schema).
- [ ] **Step 4:** `bun run test` + `bun run typecheck -F @aliko/nextjs...` → PASS.
- [ ] **Step 5:** Commit `feat: add page size and repeater overflow rules to the template schema`.

### Task 2: Pure page and entry utilities

**Files:**
- Create: `apps/nextjs/src/features/studio/utils/page.ts`, `utils/page.test.ts`

**Interfaces:**
- Consumes: Task 1 types.
- Produces:
  - `PAGE: Record<PageSize, { width: string; height: string; widthMm: number; heightMm: number; label: string }>` — a4 `210×297` label `"A4"`, letter `215.9×279.4` label `"Lettre US"`. `PAGE_PADDING = "14mm"`, `PAGE_PADDING_MM = 14`.
  - `pageCount(contentPx: number, windowPx: number): number` — `max(1, ceil(contentPx / windowPx))`, tolerant of 1px rounding.
  - `orderEntries<T extends Record<string,string|undefined>>(items: T[], order: "cv"|"recent"): T[]` — new array; `"recent"` sorts by end date then start date descending; empty end date or `/auj|présent|aujourd/i` = ongoing = newest; parse the last 4-digit year and optional month (`MM/YYYY`); unparseable keeps original relative order (stable sort).
  - `limitEntries<T>(items: T[], overflow: RepeaterOverflow): T[]` — slice to `max` for `cut`, else unchanged.
  - `entriesPast(entryBottoms: number[], line: number): number` — count of bottoms `> line + 1`.

- [ ] **Step 1: Failing tests:** `pageCount(0, 100) === 1`, `pageCount(201, 100) === 3`, `pageCount(200.5, 100) === 2`; `orderEntries` on `[{endDate:"2018"},{endDate:""},{endDate:"03/2021"}]` → ongoing first, then 2021, then 2018; test `keeps unparseable dates in CV order`; test `cut clamps to the entry count` (`max:10` on 3 items → 3); `entriesPast([100,200,300], 250) === 1`.
- [ ] **Step 2:** run → FAIL. **Step 3:** implement. **Step 4:** run → PASS.
- [ ] **Step 5:** Commit `feat: add page and entry ordering utilities to the Studio`.

### Task 3: Renderer — page size, entries, hide if empty

**Files:**
- Modify: `apps/nextjs/src/features/studio/utils/render.tsx` (remove `A4`, import `PAGE`)
- Modify: `apps/nextjs/src/features/studio/components/print-view.tsx`
- Test: `apps/nextjs/src/features/studio/utils/render.test.tsx`

**Interfaces:**
- Consumes: Task 2 `PAGE`, `PAGE_PADDING`, `orderEntries`, `limitEntries`.
- Produces:
  - `renderContent(template, resume, { mode }): ReactNode` — page vars + typography wrapper (`width: page width minus 2×padding`), no padding, no min-height. Root has class `tpl-content`.
  - `renderTemplate(...)` unchanged signature: `renderContent` inside a padded page of `PAGE[globals.pageSize]` size (used by thumbnails).
  - Repeater entries: rendered from `limitEntries(orderEntries(items, order), overflow)`; every direct child of entry `i` carries `data-entry={i}` and the repeater carries `data-repeater` ; in `edit` mode entries `i > 0` also carry `data-generated`.
  - `overflow.mode === "shrink"`: gap/padding/margin inside the repeater use `spacing × 0.5`.
  - `hideEmpty` + empty collection: in `print`, the repeater and every `heading` block of the same collection render `null`; in `edit`, the repeater keeps its placeholder with suffix `" · masqué à l’export"`.
- [ ] **Step 1: Failing tests:** `sorts entries most recent first`, `cuts after max entries`, `hides an empty section and its heading in print`, `keeps the empty placeholder in the editor`, `uses US Letter size` (root `style.height === "279.4mm"`), `marks generated entries in the editor only`.
- [ ] **Step 2:** run → FAIL. **Step 3:** implement; keep every function < 50 lines (extract `renderRepeater`). **Step 4:** run → PASS.
- [ ] **Step 5:** Print view: `@page{size:${pageSize === "letter" ? "letter" : "A4"};margin:14mm}` and render `renderContent`. Manual check: print preview of the "Contenu long (test)" set shows the same page break line as Task 5 canvas.
- [ ] **Step 6:** Commit `feat: render page size, entry order, overflow and hidden sections`.

### Task 4: Page layout measurement hook

**Files:**
- Create: `apps/nextjs/src/features/studio/hooks/use-page-layout.ts`

**Interfaces:**
- Consumes: `pageCount`, `entriesPast`, `PAGE`, `PAGE_PADDING_MM`.
- Produces: `usePageLayout(measureRef: RefObject<HTMLElement>, pageSize: PageSize): PageLayout` with
  `PageLayout = { pages: number; windowPx: number; overflows: Record<string, number> }` — `overflows[repeaterId]` = entries of a `shrink`-mode repeater (`data-overflow-mode="shrink"` attribute set by the renderer in edit mode) whose last element bottom lies past page 1's window. Measures with one `ResizeObserver` on the measuring copy; `windowPx` from a hidden `height: (heightMm − 2×padding) mm` probe (same trick as today's `a4Ref`), re-run when `pageSize` changes. Offsets measured relative to the measuring root, divided by nothing (zoom is applied to an ancestor, `offsetTop` is unzoomed).
- [ ] **Step 1:** Implement; pure math already tested in Task 2. **Step 2:** typecheck. **Step 3:** Commit with Task 5.

### Task 5: Canvas — pages, rulers, zoom, overlays

**Files:**
- Modify: `apps/nextjs/src/features/studio/components/canvas.tsx`
- Create: `apps/nextjs/src/features/studio/components/canvas-ruler.tsx`, `components/canvas-selection.tsx`

**Interfaces:**
- Consumes: Task 3 `renderContent`, Task 4 `usePageLayout`.
- Produces: `Canvas` props gain `zoom: number` and `onLayout: (layout: PageLayout) => void` (called when layout changes). `Ruler({ lengthMm, axis: "x" | "y" })` — SVG in mm units, minor tick every 5 mm, major + label every 20 mm, hairline `--border`, labels `text-[9px] tabular-nums text-muted-foreground`. `SelectionLabel({ selectedId, label })` — measures the first `[data-block-id]` match in the first page sheet and positions a primary chip `"{name} · {type}"` above it.
- [ ] **Step 1:** Replace `[zoom:0.8] 2xl:[zoom:1]` with `style={{ zoom }}`; drop the old "Fin de la page A4" line and top-bar overflow text.
- [ ] **Step 2:** Render one measuring copy (`absolute invisible pointer-events-none`, `aria-hidden`) plus `layout.pages` sheets. Sheet = page size box, `padding: 14mm`, white, `border-(--document-border)`; inner window `overflow:hidden; height: windowPx` holding `renderContent` translated by `-k × windowPx`. Sheets `inert` except the click target logic already reads `data-block-id` from any copy. Between sheets: 32px gap with a dashed hairline and a `PAGE n` micro-label (Plus Jakarta, uppercase, tabular-nums).
- [ ] **Step 3:** Rulers: top ruler over the sheet width, left ruler along the total sheets height, both inside the zoomed wrapper so they scale with zoom.
- [ ] **Step 4:** Selection: keep the injected outline style; add `[data-generated]` copies of the selected id → `outline-style: dashed` at `--border`, and `SelectionLabel`. When a `shrink` repeater still overflows, show a destructive pill on the page-1 bottom edge: `"Déborde de la page · {n} {collection label lowercase} coupée(s)"` (n from `layout.overflows`).
- [ ] **Step 5: Verify** with `bun run dev:next`, template "Deux colonnes sauge", set "Contenu long (test)": 2 pages shown, rulers aligned at 0 with the sheet edge, zoom 50–200% keeps alignment, switching to Lettre US changes page count, drag-and-drop still lands on the right block on page 2.
- [ ] **Step 6:** Commit `feat: show pages, rulers and selection label on the Studio canvas`.

### Task 6: Header — zoom and page format

**Files:**
- Modify: `apps/nextjs/src/features/studio/components/editor.tsx`

**Interfaces:**
- Produces: `Editor` owns `const [zoom, setZoom] = useState(0.8)` and `const [layout, setLayout] = useState<PageLayout>()`, passes `zoom`/`onLayout` to `Canvas` and `overflows` to `StylePanel`. `ZoomControl` (−/value/+ ghost icon buttons, steps of 0.1 within 0.25–2, value `tabular-nums` `"{round(zoom×100)} %"`), `PageSizeToggle` (two-option segmented control, outline style, `aria-pressed`) bound to `doc.globals.pageSize` via `editor.setGlobals`.
- [ ] **Step 1:** Implement both as small components in `editor.tsx` (file stays < 300 lines).
- [ ] **Step 2:** Verify ⌘Z undoes a page-size change (goes through `setGlobals` → history).
- [ ] **Step 3:** Commit `feat: add zoom and page format controls to the Studio header`.

### Task 7: UI kit — accordion, radio group, switch

**Files:**
- Create: `packages/ui/src/accordion.tsx`, `radio-group.tsx`, `switch.tsx`
- Modify: `packages/ui/package.json` (`exports` `./accordion`, `./radio-group`, `./switch`)

- [ ] **Step 1:** `bun run ui-add` for `accordion`, `radio-group`, `switch`; make them import from `radix-ui` like existing components (e.g. `collapsible.tsx`). Switch checked = `bg-primary`, unchecked = `bg-input`; no shadows beyond the house `shadow-xs`; accordion chevron rotation uses ease-out, no bounce.
- [ ] **Step 2:** `bun run lint:ws && bun run typecheck` → PASS.
- [ ] **Step 3:** Commit `feat: add accordion, radio group and switch to the UI kit`.

### Task 8: Style panel — header, accordion, data section

**Files:**
- Modify: `apps/nextjs/src/features/studio/components/style-panel.tsx`
- Create: `components/style-fields.tsx` (move `Choice`, `NumberField`, `AccentInput`), `components/data-section.tsx`, `models/block-icons.ts` (move `ICONS` out of `left-panel.tsx`, import it back there)
- Modify: `apps/nextjs/src/features/studio/utils/fields.ts` — add `blockName(block, blocks): string` (repeater/heading → collection label; text → field label or `"Texte"`; others → `BLOCK_LABELS`)
- Test: `apps/nextjs/src/features/studio/utils/fields.test.ts`

**Interfaces:**
- Consumes: Task 1 patch fields, Task 6 `overflows: Record<string, number>`, Task 7 components.
- Produces: `StylePanel` prop `overflows: Record<string, number>`.
- [ ] **Step 1: Failing test** `blockName names a repeater by its collection` (`"Expériences"`) and a text block by its field label. Run → FAIL, implement, → PASS.
- [ ] **Step 2:** Globals: one row `STYLES DU MODÈLE` + accent dot + heading font label, inside `Collapsible`, closed by default; open shows the existing globals form.
- [ ] **Step 3:** Block header: icon tile (`bg-muted`, 1px border) + `blockName` + `BLOCK_LABELS[type]` subtitle; save/delete become icon buttons with `aria-label` and `title`.
- [ ] **Step 4:** Sections → `Accordion type="multiple"`, `defaultValue={["data"]}`; titles in body weight (`text-sm font-medium`), not uppercase.
- [ ] **Step 5:** `DataSection` for repeater: rows `Lié à` (collection chip, `Changer` opens the existing collection `Select`), `Source` (`"{label} du CV · {n} entrées"`, n from the active preview resume — pass `entryCount` from `Editor` via `useResume`), `Ordre` select (`cv` "Ordre du CV", `recent` "Plus récent d’abord"), micro-label `SI LE CONTENU DÉPASSE`, `RadioGroup` flow/shrink/cut with number input for `max` (enabled only when cut), warning box (`border border-destructive text-destructive bg-background`, opaque — not `bg-destructive/10` (translucent) nor `--status-rejected-soft` (status hues stay on candidatures)) shown when `overflows[block.id] > 0`: `"Réduire l’espacement ne suffit pas : {n} entrées sortent de la page 1. Essaie « Passer à la page suivante »."`, then `Switch` "Si vide : masquer la section". Text/heading blocks keep today's field/collection selects.
- [ ] **Step 6:** `bun run test && bun run typecheck && bun run lint && bun run format` → PASS; `style-panel.tsx` < 400 lines.
- [ ] **Step 7:** Commit `feat: redesign the Studio style panel with sections and data rules`.

### Task 9: Docs

- [ ] Update `docs/CDC.md` §Studio and `docs/AppFlow.md` Studio paragraph: zoom, rulers, A4/Lettre US, multi-page, repeater overflow rules, order, hide if empty. Commit `docs: describe Studio pages and repeater rules`.

## Out of scope (named, not built)

- Link icons on the page edge for every bound block (noise; binding is already shown in the panel).
- New fonts (mockup's Source Serif 4): `FONTS` is Jakarta-only by design decision.
- Header "Aperçu"/"Publier" renames.
