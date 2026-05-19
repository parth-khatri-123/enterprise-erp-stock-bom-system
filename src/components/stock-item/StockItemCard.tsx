"use client";

import { memo, useCallback, useMemo } from "react";
import type { StockItem } from "@/types/domain";
import { useVoucherStore } from "@/store/voucher-store";
import { selectIsExpanded } from "@/store/selectors";
import { useVoucherActions } from "@/hooks/useVoucherActions";
import { StockItemHeader } from "@/components/stock-item/StockItemHeader";
import { StockItemDetails } from "@/components/stock-item/StockItemDetails";
import { BOMPanel } from "@/components/bom/BOMPanel";

export interface StockItemCardProps {
  item: StockItem;
}

/**
 * Composes header + details + BOM panel for a single stock item.
 *
 * Critical perf property:
 *   - `item` is passed in from the parent's `.map(item)` (stable
 *     reference if untouched).
 *   - Expanded flag is selected with a per-id selector.
 *   - The whole card is React.memo'd so unrelated items don't re-render.
 */
const StockItemCardComponent = ({ item }: StockItemCardProps) => {
  const actions = useVoucherActions();
  const isExpanded = useVoucherStore(
    useMemo(() => selectIsExpanded(item.id), [item.id]),
  );

  const handleToggle = useCallback(
    (id: string) => actions.toggleExpanded(id),
    [actions],
  );

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow">
      <StockItemHeader
        item={item}
        isExpanded={isExpanded}
        onToggle={handleToggle}
      />
      {isExpanded && (
        <div className="space-y-4 border-t border-slate-100 bg-slate-50/40 px-5 py-4">
          <StockItemDetails stockItemId={item.id} />
          <BOMPanel stockItemId={item.id} />
        </div>
      )}
    </div>
  );
};

export const StockItemCard = memo(StockItemCardComponent);
