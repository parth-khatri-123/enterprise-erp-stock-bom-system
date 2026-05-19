import type { StateCreator } from "zustand";
import type { StockItem } from "@/types/domain";
import type { StockItemSlice, VoucherStoreState } from "@/store/types";
import { buildSku } from "@/utils/sku";
import { createId } from "@/lib/id";

export const createStockItemSlice: StateCreator<
  VoucherStoreState,
  [["zustand/subscribeWithSelector", never]],
  [],
  StockItemSlice
> = (set) => ({
  stockItems: [],

  createStockItem: ({ name, category }) => {
    const id = createId();
    const now = Date.now();
    const newItem: StockItem = {
      id,
      name: name.trim(),
      category,
      sku: buildSku(category, now),
      bom: [],
      createdAt: now,
    };

    set((state) => ({
      stockItems: [...state.stockItems, newItem],
      expandedItemIds: [...state.expandedItemIds, id],
    }));

    return id;
  },

  updateStockItem: (id, patch) =>
    set((state) => ({
      stockItems: state.stockItems.map((item) => {
        if (item.id !== id) return item;
        const nextCategory = patch.category ?? item.category;
        // SKU is regenerated only when the category actually changes —
        // assessment says SKU follows category. Otherwise we keep the
        // existing SKU stable across renames.
        const sku =
          patch.category && patch.category !== item.category
            ? buildSku(nextCategory, Date.now())
            : item.sku;
        return {
          ...item,
          name: patch.name?.trim() ?? item.name,
          category: nextCategory,
          sku,
        };
      }),
    })),

  deleteStockItem: (id) =>
    set((state) => ({
      stockItems: state.stockItems.filter((item) => item.id !== id),
      expandedItemIds: state.expandedItemIds.filter((x) => x !== id),
      editingRow:
        state.editingRow?.stockItemId === id ? null : state.editingRow,
    })),
});
