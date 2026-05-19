"use client";

import { useMemo } from "react";
import { useVoucherStore } from "@/store/voucher-store";
import { selectBomForItem } from "@/store/selectors";
import { calculateStockItemTotals } from "@/utils/calculations";

/**
 * Per-item totals — subscribes only to the BOM of the given item.
 * Other stock items mutating will not re-render the consumer.
 */
export const useStockItemTotals = (stockItemId: string) => {
  const bom = useVoucherStore(useMemo(() => selectBomForItem(stockItemId), [stockItemId]));
  return useMemo(() => calculateStockItemTotals(bom), [bom]);
};
