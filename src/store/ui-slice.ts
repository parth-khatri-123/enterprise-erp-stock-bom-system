import type { StateCreator } from "zustand";
import type { UISlice, VoucherStoreState } from "@/store/types";

export const createUiSlice: StateCreator<
  VoucherStoreState,
  [["zustand/subscribeWithSelector", never]],
  [],
  UISlice
> = (set) => ({
  expandedItemIds: [],
  editingRow: null,

  toggleExpanded: (stockItemId) =>
    set((state) => {
      const has = state.expandedItemIds.includes(stockItemId);
      return {
        expandedItemIds: has
          ? state.expandedItemIds.filter((x) => x !== stockItemId)
          : [...state.expandedItemIds, stockItemId],
      };
    }),

  setExpanded: (stockItemIds) =>
    set(() => ({ expandedItemIds: [...stockItemIds] })),

  startEditRow: (stockItemId, materialId) =>
    set(() => ({ editingRow: { stockItemId, materialId } })),

  stopEditRow: () => set(() => ({ editingRow: null })),
});
