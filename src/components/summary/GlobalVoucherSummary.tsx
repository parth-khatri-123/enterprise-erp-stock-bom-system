"use client";

import { memo } from "react";
import {
  Banknote,
  Boxes,
  Percent,
  Scale,
  Wallet,
} from "lucide-react";
import { useVoucherTotals } from "@/hooks/useVoucherTotals";
import { formatCurrency, formatNumber } from "@/utils/formatters";

const Tile = ({
  label,
  value,
  hint,
  icon,
  emphasis,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ReactNode;
  emphasis?: boolean;
}) => (
  <div
    className={
      emphasis
        ? "rounded-lg border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white px-4 py-3"
        : "rounded-lg border border-slate-200 bg-white px-4 py-3"
    }
  >
    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-slate-500">
      <span
        className={
          emphasis
            ? "grid h-5 w-5 place-items-center rounded bg-emerald-100 text-emerald-700"
            : "grid h-5 w-5 place-items-center rounded bg-slate-100 text-slate-600"
        }
      >
        {icon}
      </span>
      {label}
    </div>
    <p
      className={
        emphasis
          ? "mt-1 text-lg font-bold text-emerald-700"
          : "mt-1 text-base font-semibold text-slate-900"
      }
    >
      {value}
    </p>
    {hint && (
      <p className="mt-0.5 text-[10px] text-slate-500">{hint}</p>
    )}
  </div>
);

/**
 * Sticky global summary card. Aggregates EVERYTHING — recomputes only
 * when `stockItems` reference changes (i.e. an actual mutation, not a
 * keystroke in the BOM action line).
 */
const GlobalVoucherSummaryComponent = () => {
  const totals = useVoucherTotals();

  return (
    <aside
      aria-label="Voucher running total"
      className="rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="border-b border-slate-100 px-5 py-3">
        <p className="text-[10px] uppercase tracking-wide text-slate-500">
          Voucher Running Total
        </p>
        <p className="mt-0.5 text-xs text-slate-600">
          Live aggregate across all stock items and BOMs.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-5">
        <Tile
          label="Stock Items"
          value={totals.itemCount.toString()}
          icon={<Boxes className="h-3 w-3" />}
        />
        <Tile
          label="Total Weight"
          value={formatNumber(totals.totalWeight)}
          hint="gm / ct mixed"
          icon={<Scale className="h-3 w-3" />}
        />
        <Tile
          label="Grand Cost"
          value={formatCurrency(totals.grandCost)}
          icon={<Wallet className="h-3 w-3" />}
        />
        <Tile
          label="Total GST"
          value={formatCurrency(totals.grandGst)}
          hint="3% across items"
          icon={<Percent className="h-3 w-3" />}
        />
        <Tile
          label="Final Voucher Amount"
          value={formatCurrency(totals.grandTotal)}
          icon={<Banknote className="h-3 w-3" />}
          emphasis
        />
      </div>
    </aside>
  );
};

export const GlobalVoucherSummary = memo(GlobalVoucherSummaryComponent);
