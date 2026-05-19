import type {
  BOMMaterial,
  ItemCategory,
  StockItem,
  Voucher,
} from "@/types/domain";

/**
 * Voucher-level (master form) slice.
 */
export interface VoucherSlice {
  voucher: Voucher;
  setVoucherNumber: (voucherNumber: string) => void;
  setWarehouse: (warehouse: string) => void;
  setDate: (date: string) => void;
}

/**
 * Stock item slice — owns the array of items and the create/update/delete
 * operations against that array.
 */
export interface StockItemSlice {
  stockItems: StockItem[];
  createStockItem: (input: { name: string; category: ItemCategory }) => string;
  updateStockItem: (
    id: string,
    patch: { name?: string; category?: ItemCategory },
  ) => void;
  deleteStockItem: (id: string) => void;
}

/**
 * BOM slice — operates on the nested `bom` array of a given stock item.
 * All ops are pure replacements (no in-place mutation) so subscriptions
 * fire cleanly.
 */
export interface BOMSlice {
  addBomMaterial: (
    stockItemId: string,
    material: Omit<BOMMaterial, "id" | "createdAt">,
  ) => void;
  updateBomMaterial: (
    stockItemId: string,
    materialId: string,
    patch: Partial<Omit<BOMMaterial, "id" | "createdAt">>,
  ) => void;
  deleteBomMaterial: (stockItemId: string, materialId: string) => void;
}

/**
 * UI / view-state slice — kept inside the same store so persistence can
 * optionally include/exclude it via `partialize`. Not business data.
 */
export interface UISlice {
  expandedItemIds: string[];
  editingRow: { stockItemId: string; materialId: string } | null;
  toggleExpanded: (stockItemId: string) => void;
  setExpanded: (stockItemIds: string[]) => void;
  startEditRow: (stockItemId: string, materialId: string) => void;
  stopEditRow: () => void;
}

export interface ResetSlice {
  resetVoucher: () => void;
}

export type VoucherStoreState = VoucherSlice &
  StockItemSlice &
  BOMSlice &
  UISlice &
  ResetSlice;
