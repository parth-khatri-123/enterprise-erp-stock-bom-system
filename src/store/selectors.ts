import type { StockItem, Voucher } from "@/types/domain";
import type { VoucherStoreState } from "@/store/types";

/**
 * Stable selector functions. Defining them outside React keeps the
 * function identity stable, which means `useVoucherStore(selector)`
 * doesn't subscribe with a new callback on every render.
 */

export const selectVoucher = (s: VoucherStoreState): Voucher => s.voucher;

export const selectStockItems = (s: VoucherStoreState): StockItem[] =>
  s.stockItems;

export const selectStockItemIds = (s: VoucherStoreState): string[] =>
  s.stockItems.map((item) => item.id);

export const selectStockItemCount = (s: VoucherStoreState): number =>
  s.stockItems.length;

export const selectExpandedItemIds = (s: VoucherStoreState): string[] =>
  s.expandedItemIds;

export const selectEditingRow = (
  s: VoucherStoreState,
): VoucherStoreState["editingRow"] => s.editingRow;

/**
 * Factory selectors — call with an id at the component level, then
 * pass the returned function to `useVoucherStore`.
 */
export const selectStockItemById =
  (id: string) =>
  (s: VoucherStoreState): StockItem | undefined =>
    s.stockItems.find((item) => item.id === id);

export const selectBomForItem =
  (id: string) =>
  (s: VoucherStoreState): StockItem["bom"] => {
    const item = s.stockItems.find((x) => x.id === id);
    return item ? item.bom : [];
  };

export const selectEditingRowForItem =
  (id: string) =>
  (s: VoucherStoreState): string | null =>
    s.editingRow && s.editingRow.stockItemId === id
      ? s.editingRow.materialId
      : null;

export const selectIsExpanded =
  (id: string) =>
  (s: VoucherStoreState): boolean =>
    s.expandedItemIds.includes(id);
