import type { StateCreator } from "zustand";
import type { BOMMaterial } from "@/types/domain";
import type { BOMSlice, VoucherStoreState } from "@/store/types";
import { createId } from "@/lib/id";

/**
 * BOM mutations always produce *new* arrays at every level of the
 * stockItems tree so React + Zustand selectors can shallow-compare safely.
 *
 * Untouched stock items keep their original reference, which means
 * memoized row components for those items don't re-render.
 */
export const createBomSlice: StateCreator<
  VoucherStoreState,
  [["zustand/subscribeWithSelector", never]],
  [],
  BOMSlice
> = (set) => ({
  addBomMaterial: (stockItemId, material) =>
    set((state) => ({
      stockItems: state.stockItems.map((item) => {
        if (item.id !== stockItemId) return item;
        const next: BOMMaterial = {
          ...material,
          id: createId(),
          createdAt: Date.now(),
        };
        return { ...item, bom: [...item.bom, next] };
      }),
    })),

  updateBomMaterial: (stockItemId, materialId, patch) =>
    set((state) => ({
      stockItems: state.stockItems.map((item) => {
        if (item.id !== stockItemId) return item;
        const nextBom = item.bom.map((row) =>
          row.id === materialId ? { ...row, ...patch } : row,
        );
        return { ...item, bom: nextBom };
      }),
    })),

  deleteBomMaterial: (stockItemId, materialId) =>
    set((state) => ({
      stockItems: state.stockItems.map((item) => {
        if (item.id !== stockItemId) return item;
        return {
          ...item,
          bom: item.bom.filter((row) => row.id !== materialId),
        };
      }),
      editingRow:
        state.editingRow?.materialId === materialId ? null : state.editingRow,
    })),
});
