import { createJSONStorage, type PersistOptions } from "zustand/middleware";
import type { VoucherStoreState } from "@/store/types";
import { STORE_STORAGE_KEY, safeLocalStorage } from "@/utils/storage";

/**
 * Only persist business data + the expanded UI list (it's nice to retain
 * across refreshes). The `editingRow` pointer is intentionally NOT
 * persisted — a dangling edit pointer after refresh would surprise users.
 */
type PersistedSlice = Pick<
  VoucherStoreState,
  "voucher" | "stockItems" | "expandedItemIds"
>;

export const persistOptions: PersistOptions<VoucherStoreState, PersistedSlice> = {
  name: STORE_STORAGE_KEY,
  version: 1,
  storage: createJSONStorage(() => safeLocalStorage),
  partialize: (state): PersistedSlice => ({
    voucher: state.voucher,
    stockItems: state.stockItems,
    expandedItemIds: state.expandedItemIds,
  }),
};
