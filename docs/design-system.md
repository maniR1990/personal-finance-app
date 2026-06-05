# Design system (`@personalfinance/platform`)

## Colors

Two themes via `<html data-theme="…">`:

| Token | Greige (default) | Slate |
|-------|------------------|-------|
| Background | `#F9F9F7` | `#F4F5F7` |
| Surface | `#EBEBE6` | `#E2E4E9` |
| Text | `#333333` | `#2A2F35` |
| Muted / border | `#A39B8B` | `#7A8B99` |

CSS variables: `--pf-color-*`. Utilities: `pf-card`, `pf-text-muted`, etc.

## Typography

- **Sans:** Geist (`geist/font/sans` → `--font-geist-sans`, bridged to `--pf-font-sans`)
- **Mono:** Geist Mono (`geist/font/mono` → `--font-geist-mono`, used for `code` / `pre`)
- **Root size:** 12px (`$font-size-root`)
- **Scale:** xs → xl (0.75rem–1.5rem) via `--pf-font-size-*`
- **Roles:** `pf-heading-1`, `pf-heading-2`, `pf-lead`, `pf-caption`, `pf-label`, semantic mixins in `_typography.scss`

Import in apps:

```scss
@use "@personalfinance/platform/styles/tokens" as *;
// or full system:
@import "@personalfinance/platform/styles/global.scss";
```

Shell loads fonts in `layout.tsx` and `global.scss` from platform.

## Theme switch

Use **`ThemeSwitcher`** from `@personalfinance/platform` (persists to `localStorage`), or set manually:

```html
<html data-theme="slate">
```

## Principal UI review (typography + color)

| Area | Assessment |
|------|------------|
| **Geist + soft neutrals** | Strong for long sessions: no pure black/white, Geist Sans for UI, Geist Mono for code and amounts. |
| **12px root** | Works for dense finance UI; consider `clamp()` on headings for small screens later. |
| **Hierarchy** | xl/lg headings, sm lead/muted, label weight on buttons — clear scan path. |
| **Mono discipline** | Reserved for `code`, `pre`, and **`.pf-amount`** (tabular nums) — keeps body warm, numbers aligned. |
| **Greige vs slate** | Greige default = personal/warm; slate = cooler dashboard; toggle validates both palettes. |
| **Follow-ups** | Dark mode palette; responsive type scale; use `.pf-amount` on currency when transaction UI ships. |

## Atoms

React primitives in `@personalfinance/platform` (BEM classes `pf-typography`, `pf-text-field`, `pf-button`, `pf-checkbox`, `pf-select`).

Each atom lives in its own folder under `packages/platform/src/components/<AtomName>/` (`<AtomName>.types.ts`, `<AtomName>.tsx`, `<AtomName>.stories.tsx`, `index.ts`). Public exports are re-exported from `components/atoms/index.ts`.

Each atom lives in its own folder under `packages/platform/src/components/<Name>/`:

| File | Role |
|------|------|
| `<Name>.tsx` | Component implementation |
| `<Name>.types.ts` | Props, variant constants, exported types |
| `<Name>.stories.tsx` | Storybook (title `Platform/Atoms/<Name>`) |
| `index.ts` | Barrel export for the atom |

Public API is re-exported from `packages/platform/src/components/atoms/index.ts` and `packages/platform/src/index.ts`.

### Typography

| Prop | Values / notes |
|------|----------------|
| `variant` | `h1`–`h6`, `subtitle1`, `subtitle2`, `body1`, `body2`, `caption`, `overline` |
| `component` | Polymorphic element (defaults: headings → `h1`–`h6`, subtitles → `h6`, body → `p`, caption/overline → `span`) |
| `color` | `primary` (default), `secondary`, `muted`, `error`, `inherit` |

### Icon

[Phosphor Icons](https://phosphoricons.com/) via `@phosphor-icons/react`, wrapped for consistent sizing (`Icon` in `components/Icon/`).

| Prop | Notes |
|------|--------|
| `name` | Curated set — see `iconNames` in `Icon.types.ts` (e.g. `info`, `x`, `caretDown`, `dotsThreeVertical`, `pencilSimple`, …) |
| `size` | `xs`–`lg` mapped to pixel sizes (default `md`) |
| `weight` | Phosphor weights: `thin`, `light`, `regular`, `bold`, `fill`, `duotone` |
| … | Other Phosphor / SVG props pass through (`className`, `aria-hidden`, …) |

### Input

| Prop | Notes |
|------|--------|
| `label` | Optional; wired with `htmlFor` |
| `helperText` | Shown below when not in error |
| `error` / `errorMessage` | Sets `aria-invalid` and error styling |
| `disabled`, `fullWidth` | Standard states |
| `id` | Optional; auto-generated when omitted |

`TextField` is an alias for `Input`. Native input props (`type`, `value`, `onChange`, `placeholder`, `name`, …) pass through.

### Button

| Prop | Values / notes |
|------|----------------|
| `variant` | `contained` (default), `outlined`, `text` |
| `color` | `primary` (default), `secondary`, `error` |
| `size` | `small`, `medium` (default), `large` |
| `fullWidth`, `disabled`, `type` | Standard button behavior |
| `startIcon` / `endIcon` | Optional `ReactNode` slots |
| `className`, `children` | BEM root `pf-button` with `--variant-*`, `--color-*`, `--size-*` |

Remaining native `<button>` attributes spread through.

### Checkbox

| Prop | Notes |
|------|--------|
| `label` | Associated via wrapping `<label>` |
| `helperText` / `error` / `errorMessage` | Same pattern as Input (`aria-describedby`, `aria-invalid`) |
| `indeterminate` | Sets native indeterminate state via ref |
| `checked`, `defaultChecked`, `onChange` | Controlled or uncontrolled |
| `disabled`, `id`, `name`, `value`, `className` | Standard |

### Select

| Prop | Notes |
|------|--------|
| `label`, `helperText`, `error`, `errorMessage` | Same accessibility pattern as Input |
| `options` | `{ value, label, disabled? }[]` **or** `children` as `<option>` elements |
| `placeholder` | Renders an empty-value first option |
| `fullWidth`, `disabled`, `value`, `defaultValue`, `onChange` | Native `<select>` behavior; chevron is a Phosphor `caretDown` icon (not the system widget glyph) |
| `id`, `name`, `className` | Standard |

### Table (data table compound)

Composable primitives under `components/Table/`:

| Component | Role |
|-----------|------|
| `Table` | Root card; `striped`, `stickyHeader`, `stickyHeaderOffset` (CSS length → sticky `top`), `compact`, `responsive` |
| `TableToolbar` | Title, `description` (compact [i] hover — no extra toolbar height), `actions`, children |
| `TableScroll` | Horizontal scroll wrapper (also the vertical scrollport when you cap height, e.g. `max-height`, for sticky headers) |
| `TableElement` | Native `<table>` |
| `TableHeader` / `TableBody` | `<thead>` / `<tbody>` |
| `TableRow` | `<tr>`; `selected` for highlight; optional collapsible detail via `nested`, `nestedColSpan`, `expanded` / `onExpandedChange` (or `defaultExpanded`) |
| `TableExpanderButton` | Chevron toggle; use inside an expandable `TableRow` (sets `aria-expanded` / `aria-controls`) |
| `TableCell` | `<th>` / `<td>` via `header`; `align`, `numeric`, `dataLabel` (for stack layout); optional inline edit via `editable`, `onEditCommit`, `editTrigger`, etc. |
| `TablePagination` | Range label, page size, prev/next |

**Responsive:** Default `responsive="scroll"` — toolbar/pagination wrap; `TableScroll` pans wide tables (`min-width: 36rem`). Use `responsive="stack"` and set `dataLabel` on body cells for a card layout below **640px**.

**Expandable rows:** Pair `TableRow`’s `nested` + `nestedColSpan` with `TableExpanderButton` in the first column. Zebra striping counts each logical category as one body row; the nested panel is a second `<tr>`, so for category + sub-rows layouts consider `striped={false}` for cleaner visuals.

### Badge

| Prop | Notes |
|------|--------|
| `tone` | `default`, `primary`, `success`, `warning`, `error`, `muted` |
| `size` | `sm`, `md` |
| `children`, `className` | BEM `pf-badge` |

### Pill

| Prop | Notes |
|------|--------|
| `tone` / `size` | Same as Badge |
| `onDismiss` | Optional; shows × control and calls on click |
| `dismissLabel` | `aria-label` for dismiss (default `"Remove"`) |
| `children` | Truncates with ellipsis when long |

```tsx
<Badge tone="success">Paid</Badge>
<Pill tone="muted" onDismiss={() => removeFilter(id)}>Housing</Pill>
```

```tsx
<Table striped stickyHeader stickyHeaderOffset="48px">
  <TableToolbar
    title="Accounts"
    description="Balances and types across your workspace."
    actions={<Button>Add</Button>}
  />
  <TableScroll>
    <TableElement>
      <TableHeader>...</TableHeader>
      <TableBody>...</TableBody>
    </TableElement>
  </TableScroll>
  <TablePagination page={0} pageCount={3} pageSize={10} totalRows={25} onPageChange={setPage} />
</Table>
```

```tsx
<TableRow
  nestedColSpan={3}
  expanded={open}
  onExpandedChange={setOpen}
  nested={<ul className="pf-table__nested-list">...</ul>}
>
  <TableCell>
    <TableExpanderButton label="Show sub-categories for Food" />
    Food & dining
  </TableCell>
  <TableCell align="right" numeric>...</TableCell>
  <TableCell />
</TableRow>
```

### InfoHover (compact hint / “hover card”)

| Prop | Notes |
|------|--------|
| `content` | Shown in a **portaled** floating panel (not clipped by `overflow: hidden` on tables) |
| `label` | `aria-label` on the [i] trigger |
| `align` | `start` (default) or `end` for horizontal placement |

**Interaction:** Hover or keyboard **focus** opens the panel; **Escape** closes it. On **coarse / no-hover** pointers, **tap** toggles the panel until tap-outside.

Use **`InfoHover`** beside tab labels, accordion headers, or field labels whenever explanatory copy should not consume vertical space. **`DialogDescription`** supports `variant="hint"` for the same pattern (see Overlays).

### Separator

| Prop | Notes |
|------|--------|
| `orientation` | `horizontal` (default) or `vertical` (in-flow column rule) |
| `decorative` | Default `true` — `role="none"` + `aria-hidden`. Set `false` for a meaningful document break (`role="separator"`) |

### Progress

| Prop | Notes |
|------|--------|
| `value` / `max` | Determinate bar (`value` 0–`max`, default max 100) |
| `indeterminate` | Indeterminate sweep animation |
| `size` | `sm` \| `md` |
| `label` | Required accessible name (`aria-label` on `role="progressbar"`) |

### Tabs

Compound under `components/Tabs/`: **`Tabs`**, **`TabsList`**, **`TabsTrigger`**, **`TabsContent`**.

| Part | Notes |
|------|--------|
| `Tabs` | `value` / `defaultValue` / `onValueChange` — if `defaultValue` is omitted, first tab is auto-selected after mount |
| `TabsList` | `role="tablist"`; `orientation` for vertical strip; **Arrow / Home / End** keyboard navigation |
| `TabsTrigger` | `value` matches a panel; **`children`** may include **`Icon`** + text |
| `TabsContent` | `value`; optional `forceMount` to keep inactive panels in the DOM (`hidden`) |

### Accordion

Compound: **`Accordion`**, **`AccordionItem`**, **`AccordionTrigger`**, **`AccordionContent`**.

| Prop / area | Notes |
|-------------|--------|
| `Accordion` | `type="single"` (default) or `"multiple"`; **`collapsible`** (single) closes the open item; controlled `value` / `values` + change handlers |
| `AccordionItem` | Required string **`value`** (stable id) |
| Nesting | Place another **`Accordion`** inside **`AccordionContent`** — each root has its own state (deep trees supported) |

### Charts (Recharts)

Dependency **`recharts`**. Finance-focused wrappers in **`components/Charts/`** (all **`"use client"`**).

| Export | Behaviour |
|--------|-----------|
| **`WhereDidItGoChart`** | Thin donut — **no** slice labels; **tooltip** = category + exact ₹ on hover; **Total spent** in center (hollow); empty data shows caption. |
| **`BudgetVarianceChart`** | Rows: **`actual`** / **`planned`** text; gray **track** = full baseline; dark **fill** proportional to variance; **`--pf-color-error`** when over planned. |
| **`LifestyleCreepChart`** | **`type="monotone"`** area + gradient; **months** on X only; **`YAxis` hidden**; no grid; tooltip with formatted ₹. |

Data types: **`DonutChartSlice`**, **`BudgetBarRow`**, **`LifestyleCreepPoint`**. Helpers: **`formatCurrencyINR`**, **`donutColorForIndex`**. Styles **`_charts.scss`**.

### Toasts (Sonner)

[Sonner](https://sonner.emilkowal.ski/) for lightweight, auto-dismissing feedback (save, autosync, errors).

| Export | Role |
|--------|------|
| **`PfToaster`** | Mount **once** in the app shell (e.g. root `<body>`). Bottom-right stack, **2s** default duration (`PF_TOAST_DURATION_MS`), `richColors`, no close button. |
| **`toast`** | `toast.success("₹500 added to Meat")`, `toast.message(…)`, `toast.error(…)`, `toast.promise(…)`, etc. |
| **`PF_TOAST_DURATION_MS`** | Shared default (2000) — pass `duration` on a call to override. |

Styles live in `_sonner.scss` (uses `--pf-color-*` via Sonner CSS variables where supported).

```tsx
import { PfToaster, toast } from "@personalfinance/platform";

// layout.tsx
<body>
  {children}
  <PfToaster />
</body>

// after logging an expense
toast.success("₹500 added to Meat", { description: "Groceries · Meat" });
```

### Overlays (z-index)

CSS variables in `_layers.scss`:

| Token | Value | Use |
|-------|-------|-----|
| `--pf-z-table-sticky` | 1 | Sticky table header |
| `--pf-z-dropdown` | 1000 | Dropdown menus (portaled to `document.body`) |
| `--pf-z-overlay` | 1100 | Dialog backdrop |
| `--pf-z-dialog` | 1101 | Dialog panel |
| `--pf-z-hover-hint` | 1102 | `InfoHover` panels (above dialog content when portaled) |
| `--pf-z-toast` | 12000 | Toast stack (`PfToaster` / Sonner) |

| Component | Notes |
|-----------|--------|
| `Radio` / `RadioGroup` | Native radios; vertical or horizontal |
| `DropdownMenu` | Native menu + portal; Escape / click-outside to dismiss |
| `TableActionMenu` | Row ⋯ trigger; portals above table overflow |
| `Dialog` | Portal, focus trap, scroll lock; bottom sheet &lt; 640px |
| `DialogDescription` | `variant="default"` — visible lead text; `variant="hint"` — `aria-describedby` text is screen-reader-only plus [i] hover for sighted users (place next to `DialogTitle` inside `.pf-dialog__headline`) |
| `InfoHover` | Generic [i] + hover / tap hint |
| `Separator` | Horizontal / vertical rule; decorative vs semantic |
| `Progress` | Linear determinate / indeterminate meter |
| `Tabs` | Tablist + tab panels; icons in triggers supported |
| `Accordion` | Single / multiple expand; nest for category → sub-category trees |
| `PfToaster` / `toast` | Sonner host + imperative API; above dialogs |
| Charts | Recharts wrappers: donut, budget bars, lifestyle area |

## Storybook

Stories live in each atom folder (`packages/platform/src/components/<Name>/*.stories.tsx`).

```bash
pnpm install
pnpm storybook
```

Open **http://localhost:6006**.

- **Playground** — each atom’s primary story; use the **Controls** panel to change variant, color, size, labels, error/disabled, etc.
- **VariantMatrix / ColorMatrix / StateMatrix** — read-only grids of all combinations.
- Toolbar **paintbrush** — switch **Warm Greige** / **Soft Slate** (`data-theme`).

Shared story helpers live in `packages/platform/src/storybook/` (`parameters`, `argTypes`, `decorators`).
