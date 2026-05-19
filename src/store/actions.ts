import type { VoucherStoreState } from "@/store/types";
import { useVoucherStore } from "@/store/voucher-store";

/**
 * Imperative action accessors.
 *
 * Reading action functions out-of-render avoids creating new subscribers.
 * Use `useVoucherActions()` inside components when you only need to
 * dispatch — it never re-renders the consumer.
 */
type ActionKeys =
  | "setVoucherNumber"
  | "setWarehouse"
  | "setDate"
  | "createStockItem"
  | "updateStockItem"
  | "deleteStockItem"
  | "addBomMaterial"
  | "updateBomMaterial"
  | "deleteBomMaterial"
  | "toggleExpanded"
  | "setExpanded"
  | "startEditRow"
  | "stopEditRow"
  | "resetVoucher";

type VoucherActions = Pick<VoucherStoreState, ActionKeys>;

/**
 * Reads action functions directly from the store. Stable identity —
 * does not subscribe the calling component.
 */
export const getVoucherActions = (): VoucherActions => {
  const s = useVoucherStore.getState();
  return {
    setVoucherNumber: s.setVoucherNumber,
    setWarehouse: s.setWarehouse,
    setDate: s.setDate,
    createStockItem: s.createStockItem,
    updateStockItem: s.updateStockItem,
    deleteStockItem: s.deleteStockItem,
    addBomMaterial: s.addBomMaterial,
    updateBomMaterial: s.updateBomMaterial,
    deleteBomMaterial: s.deleteBomMaterial,
    toggleExpanded: s.toggleExpanded,
    setExpanded: s.setExpanded,
    startEditRow: s.startEditRow,
    stopEditRow: s.stopEditRow,
    resetVoucher: s.resetVoucher,
  };
};
