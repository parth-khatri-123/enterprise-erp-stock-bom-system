"use client";

import { memo, useMemo } from "react";
import { useVoucherStore } from "@/store/voucher-store";
import { selectBomForItem, selectEditingRow } from "@/store/selectors";
import { BOMActionLine } from "@/components/bom/BOMActionLine";
import { BOMTable } from "@/components/bom/BOMTable";

export interface BOMPanelProps {
  stockItemId: string;
}

/**
 * BOM panel = Action Line + Table.
 *
 * Subscribes to:
 *   - this item's BOM array (selectBomForItem)
 *   - the global editing pointer (only consumed when it targets this item)
 *
 * Other stock items mutating their BOM doesn't re-render this panel.
 */
const BOMPanelComponent = ({ stockItemId }: BOMPanelProps) => {
  const bom = useVoucherStore(
    useMemo(() => selectBomForItem(stockItemId), [stockItemId]),
  );
  const editingRow = useVoucherStore(selectEditingRow);

  const editingMaterial = useMemo(() => {
    if (!editingRow || editingRow.stockItemId !== stockItemId) return null;
    return bom.find((m) => m.id === editingRow.materialId) ?? null;
  }, [editingRow, bom, stockItemId]);

  return (
    <div>
      <BOMActionLine
        stockItemId={stockItemId}
        existingMaterials={bom}
        editingMaterial={editingMaterial}
      />
      <BOMTable stockItemId={stockItemId} bom={bom} />
    </div>
  );
};

export const BOMPanel = memo(BOMPanelComponent);
