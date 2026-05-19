import { create } from "zustand";
import { persist, subscribeWithSelector } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";
import type { VoucherStoreState } from "@/store/types";
import { createVoucherSlice } from "@/store/voucher-slice";
import { createStockItemSlice } from "@/store/stock-item-slice";
import { createBomSlice } from "@/store/bom-slice";
import { createUiSlice } from "@/store/ui-slice";
import { persistOptions } from "@/store/persistence";
import { buildInitialVoucher } from "@/store/initial-state";

/**
 * Single Zustand store composed from focused slices.
 *
 * Middleware:
 *   - subscribeWithSelector → selector-scoped subscriptions outside React
 *   - persist               → LocalStorage rehydration
 *
 * Inside React, prefer `useVoucherStore(selector)` or
 * `useVoucherStoreShallow(selector)` — never grab the whole store.
 */
export const useVoucherStore = create<VoucherStoreState>()(
  subscribeWithSelector(
    persist(
      (...a) => ({
        ...createVoucherSlice(...a),
        ...createStockItemSlice(...a),
        ...createBomSlice(...a),
        ...createUiSlice(...a),
        resetVoucher: () => {
          const [set] = a;
          set(() => ({
            voucher: buildInitialVoucher(),
            stockItems: [],
            expandedItemIds: [],
            editingRow: null,
          }));
        },
      }),
      persistOptions,
    ),
  ),
);

/**
 * Convenience hook for selectors that return objects/arrays — wraps
 * the selector in `useShallow` so referential changes don't cause
 * spurious re-renders.
 */
export const useVoucherStoreShallow = <T>(
  selector: (state: VoucherStoreState) => T,
): T => useVoucherStore(useShallow(selector));
