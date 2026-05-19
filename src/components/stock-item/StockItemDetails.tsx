"use client";

import { memo, useMemo } from "react";
import { Wallet, Scale, Percent, Banknote } from "lucide-react";
import { useStockItemTotals } from "@/hooks/useStockItemTotals";
import { formatCurrency, formatNumber } from "@/utils/formatters";

export interface StockItemDetailsProps {
  stockItemId: string;
}

/**
 * Detailed metric strip rendered inside the expanded accordion.
 */
const StockItemDetailsComponent = ({ stockItemId }: StockItemDetailsProps) => {
  const totals = useStockItemTotals(stockItemId);

  const tiles = useMemo(
    () => [
      {
        key: "weight",
        label: "Total Net Weight",
        value: formatNumber(totals.totalNetWeight),
        icon: <Scale className="h-3.5 w-3.5" />,
        tone: "text-slate-700",
      },
      {
        key: "cost",
        label: "Cost Price",
        value: formatCurrency(totals.costPrice),
        icon: <Wallet className="h-3.5 w-3.5" />,
        tone: "text-slate-700",
      },
      {
        key: "gst",
        label: "GST (3%)",
        value: formatCurrency(totals.gstAmount),
        icon: <Percent className="h-3.5 w-3.5" />,
        tone: "text-amber-700",
      },
      {
        key: "final",
        label: "Final Price",
        value: formatCurrency(totals.finalPrice),
        icon: <Banknote className="h-3.5 w-3.5" />,
        tone: "text-emerald-700",
      },
    ],
    [totals],
  );

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {tiles.map((t) => (
        <div
          key={t.key}
          className="rounded-md border border-slate-200 bg-slate-50/50 px-3 py-2"
        >
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-slate-500">
            {t.icon}
            <span>{t.label}</span>
          </div>
          <p className={`mt-0.5 text-sm font-semibold ${t.tone}`}>{t.value}</p>
        </div>
      ))}
    </div>
  );
};

export const StockItemDetails = memo(StockItemDetailsComponent);
