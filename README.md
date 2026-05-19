# Enterprise ERP — Stock Voucher & Nested BOM System

Production-grade Next.js module that models the real workflow used in a manufacturing / jewelry ERP:

> **Voucher → Many Stock Items → Each Item has its own Bill of Materials (BOM)**

The app is a high-performance **Nested CRUD engine** with a centralized calculation engine, optimized Zustand subscriptions, deep LocalStorage persistence and strict TypeScript typing across every layer.

---

## Tech Stack

| Concern        | Choice                                                |
| -------------- | ----------------------------------------------------- |
| Framework      | **Next.js 16** (App Router, Turbopack, React 19.2)    |
| Language       | **TypeScript** — `strict` mode, zero `any`            |
| Styling        | **Tailwind CSS v4** (compact ERP aesthetic)           |
| State          | **Zustand v5** + `persist` + `subscribeWithSelector`  |
| Forms          | **React Hook Form** + **Zod** resolver                |
| Icons          | **lucide-react**                                      |
| Class utils    | `clsx` + `tailwind-merge`                             |

---

## Quick Start

```bash
# Clone
git clone https://github.com/<your-username>/enterprise-erp-stock-bom-system.git
cd enterprise-erp-stock-bom-system

# Install (any package manager works)
npm install
# or
pnpm install
# or
yarn install

# Dev server (Turbopack)
npm run dev

# Production build / serve
npm run build
npm run start

# Lint
npm run lint
```

App runs at <http://localhost:3000>.

---

## Folder Structure

```
src/
├── app/                      # Next.js App Router (layout + page + css)
├── components/
│   ├── voucher/              # Master voucher form
│   ├── stock-item/           # Stock-item card, list, create dialog, summary, details
│   ├── bom/                  # BOM action line, table, row, panel
│   ├── summary/              # Global voucher summary
│   ├── shared/               # AppHeader, HydrationBoundary
│   └── ui/                   # Button, Input, Select, Card, Badge,
│                             #   Dialog, Toast, EmptyState, Label, SegmentedToggle
│
├── store/
│   ├── voucher-store.ts      # Composed Zustand store
│   ├── voucher-slice.ts      # Master voucher fields
│   ├── stock-item-slice.ts   # Stock item CRUD
│   ├── bom-slice.ts          # Nested BOM CRUD
│   ├── ui-slice.ts           # expanded items, edit row pointer
│   ├── selectors.ts          # Stable, narrow selectors (per-id factories)
│   ├── actions.ts            # Stable action accessors
│   ├── persistence.ts        # `persist` middleware options
│   ├── initial-state.ts      # Seed values
│   └── types.ts              # Slice interfaces
│
├── hooks/
│   ├── useVoucherTotals.ts   # Memoized grand totals
│   ├── useStockItemTotals.ts # Memoized per-item totals
│   ├── useVoucherActions.ts  # Stable dispatch bag
│   └── useHasHydrated.ts     # SSR-safe persist hydration gate
│
├── schemas/                  # Zod schemas (bom, stock-item, voucher)
├── types/                    # Domain types (BOMMaterial, StockItem, Voucher, …)
├── utils/
│   ├── calculations.ts       # Pure calculation engine (row → item → voucher)
│   ├── sku.ts                # Auto-SKU + voucher-number generators
│   ├── constants.ts          # Market rates, categories, GST, validation caps
│   ├── formatters.ts         # INR currency / weight / date helpers
│   └── storage.ts            # SSR-safe LocalStorage wrapper
│
└── lib/                      # cn() + id generator
```

---

## State Architecture

- **One Zustand store, four slices.** `voucher` (master form), `stockItems` (parent CRUD), `bom` ops (nested CRUD on `stockItems[i].bom`), and lightweight `ui` (expanded ids, active edit-row pointer).
- **Normalized, no derived state.** Only raw inputs live in the store. All money, weights, GST and final prices are produced on-demand by `utils/calculations.ts` and cached in components via `useMemo`.
- **Persistence via `persist` middleware.** Business data + UI expansion state are written to LocalStorage (`erp-voucher-store-v1`). The `editingRow` pointer is intentionally **not** persisted so refreshes never resume a dangling edit.

## Zustand Optimization Strategy

- **Selector-based subscriptions everywhere.** Components never grab the whole store. They use stable, top-level selectors (`selectStockItems`, `selectVoucher`, …) or per-id factory selectors (`selectBomForItem(id)`, `selectIsExpanded(id)`, `selectEditingRowForItem(id)`).
- **`useShallow`** wraps selectors that return objects/arrays so referentially-equal results don't trigger re-renders.
- **Immutable, surgical updates.** `addBomMaterial` / `updateBomMaterial` / `deleteBomMaterial` produce new arrays only along the path of the affected item. Untouched stock items keep their reference, so `React.memo` on `StockItemCard` and `BOMTableRow` bails out.
- **`subscribeWithSelector` middleware** is enabled — selectors can be used from non-React code (e.g. effects, side-channels) without subscribing the consumer.
- **Stable action bag.** Actions are pulled via `useVoucherActions()` (one-shot read of `getState()`) so dispatching never subscribes the dispatching component.

## Calculation Engine

All math is centralized in [`src/utils/calculations.ts`](src/utils/calculations.ts). JSX never embeds business formulas.

**Row level** (per BOM material):

```text
totalMaterialWeight = weight + (weight * wastage% / 100)
baseCost            = totalMaterialWeight * marketRate
makingChargeCost    = FIXED      → weight * makingChargeValue
                    = PERCENTAGE → baseCost * makingChargeValue / 100
rowTotalPrice       = baseCost + makingChargeCost
```

**Item level** (aggregate of all rows in a stock item's BOM):

```text
costPrice  = Σ rowTotalPrice
gstAmount  = costPrice * 3%
finalPrice = costPrice + gstAmount
```

**Voucher level** (aggregate of all stock items):

```text
grandCost  = Σ item.costPrice
grandGst   = Σ item.gstAmount
grandTotal = Σ item.finalPrice
```

All values are rounded to 2 decimals at the boundary for stable display.

## Performance Optimizations

- `React.memo` on every list-rendered component: `StockItemCard`, `StockItemHeader`, `StockItemSummary`, `StockItemDetails`, `BOMPanel`, `BOMTable`, `BOMTableRow`.
- Row calculations are memoized with `useMemo(() => calculateRow(material), [material])` so they only recompute when *that specific row's* material changes.
- Voucher totals and per-item totals are memoized hooks (`useVoucherTotals`, `useStockItemTotals`) keyed on the slice they actually depend on.
- **The BOM Action Line owns its own React Hook Form instance** — typing into the input fields *never* re-renders the saved BOM table, the stock item header, the other items, or the master voucher. Only the action line and its live preview row recompute.
- Hydration is gated by `useHasHydrated` so server HTML and the rehydrated tree match exactly (no React hydration mismatches).

## Validation Rules

Enforced via Zod (`src/schemas/bom.ts`) and surfaced through React Hook Form:

1. **No negative or zero values** anywhere — Weight, Wastage, Making Charge, Market Rate.
2. **Wastage cap of 20%.** Exceeding the cap shows *"Wastage cannot exceed industry standard of 20%"* and **disables the Add/Update button**.
3. **Duplicate material guard.** Adding the same `MaterialType` twice in the same item's BOM is blocked; a toast suggests editing the existing row instead.
4. Stock-item name min length and category enum are validated (`src/schemas/stock-item.ts`).
5. SKU is read-only/disabled — generated from `<CategoryInitials>-<UnixSeconds>` and regenerated only when category changes.

## Persistence

- Zustand `persist` writes to LocalStorage (`erp-voucher-store-v1`).
- Rehydration is non-blocking; the UI shows a stable skeleton via `HydrationBoundary` until persist finishes.
- `safeLocalStorage` wraps reads/writes so SSR, quota errors and private-mode browsers degrade gracefully.

## Deployment (Vercel)

1. Push the repo to GitHub.
2. Go to <https://vercel.com/new> → Import the repository.
3. No environment variables required.
4. Build command: `next build`. Output: `.next`.
5. Deploy. Vercel auto-detects Next.js 16 and uses Turbopack out of the box.

---

## Engineering Notes

- All types live in `src/types/domain.ts` — `BOMMaterial`, `StockItem`, `Voucher`, `StockItemTotals`, `VoucherTotals`, plus enum literals for `MaterialType`, `ItemCategory`, `MakingChargeType`. **No `any` anywhere.**
- Currency display uses `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })`.
- Path alias `@/*` resolves to `./src/*`.
- The repo is intentionally free of `console.log`, dead code, and untyped escape hatches.
