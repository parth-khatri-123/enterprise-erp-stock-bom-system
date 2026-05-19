"use client";

import { memo } from "react";
import { useStockItemTotals } from "@/hooks/useStockItemTotals";
import { formatCurrency, formatNumber } from "@/utils/formatters";

export interface StockItemSummaryProps {
  stockItemId: string;
}

/**
 * Lives on the right-hand side of the accordion header.
 * Only reads the item's BOM via the per-item totals hook, so other
 * stock items don't trigger a re-render here.
 */
const StockItemSummaryComponent = ({ stockItemId }: StockItemSummaryProps) => {
  const totals = useStockItemTotals(stockItemId);

  return (
    <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:gap-5 text-right">
      <Stat label="Rows" value={totals.rowCount.toString()} />
      <Stat label="Net Wt" value={formatNumber(totals.totalNetWeight)} />
      <Stat label="Cost" value={formatCurrency(totals.costPrice)} muted />
      <Stat
        label="Final"
        value={formatCurrency(totals.finalPrice)}
        emphasis
      />
    </div>
  );
};

const Stat = ({
  label,
  value,
  muted,
  emphasis,
}: {
  label: string;
  value: string;
  muted?: boolean;
  emphasis?: boolean;
}) => (
  <div className="flex flex-col">
    <span className="text-[10px] uppercase tracking-wide text-slate-400">
      {label}
    </span>
    <span
      className={
        emphasis
          ? "text-sm font-semibold text-emerald-700"
          : muted
            ? "text-xs text-slate-600"
            : "text-sm font-medium text-slate-800"
      }
    >
      {value}
    </span>
  </div>
);

export const StockItemSummary = memo(StockItemSummaryComponent);
