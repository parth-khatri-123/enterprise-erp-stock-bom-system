"use client";

import { useMemo } from "react";
import { useVoucherStore } from "@/store/voucher-store";
import { selectStockItems } from "@/store/selectors";
import { calculateVoucherTotals } from "@/utils/calculations";

/**
 * Live, memoized voucher-level totals.
 *
 * Re-runs only when the `stockItems` reference changes (Zustand returns
 * the same array reference unless an actual mutation happened).
 */
export const useVoucherTotals = () => {
  const stockItems = useVoucherStore(selectStockItems);
  return useMemo(() => calculateVoucherTotals(stockItems), [stockItems]);
};
