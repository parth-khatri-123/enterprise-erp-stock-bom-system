import type { StateCreator } from "zustand";
import type { VoucherSlice, VoucherStoreState } from "@/store/types";
import { buildInitialVoucher } from "@/store/initial-state";

export const createVoucherSlice: StateCreator<
  VoucherStoreState,
  [["zustand/subscribeWithSelector", never]],
  [],
  VoucherSlice
> = (set) => ({
  voucher: buildInitialVoucher(),

  setVoucherNumber: (voucherNumber) =>
    set((state) => ({
      voucher: { ...state.voucher, voucherNumber },
    })),

  setWarehouse: (warehouse) =>
    set((state) => ({
      voucher: { ...state.voucher, warehouse },
    })),

  setDate: (date) =>
    set((state) => ({
      voucher: { ...state.voucher, date },
    })),
});
