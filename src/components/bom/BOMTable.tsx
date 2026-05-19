"use client";

import { memo, useCallback, useMemo, useState } from "react";
import { Layers } from "lucide-react";
import type { BOMMaterial } from "@/types/domain";
import { useVoucherActions } from "@/hooks/useVoucherActions";
import { useVoucherStore } from "@/store/voucher-store";
import { selectEditingRowForItem } from "@/store/selectors";
import { BOMTableRow } from "@/components/bom/BOMTableRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { MATERIAL_LABELS } from "@/utils/constants";

export interface BOMTableProps {
  stockItemId: string;
  bom: ReadonlyArray<BOMMaterial>;
}

const BOMTableComponent = ({ stockItemId, bom }: BOMTableProps) => {
  const actions = useVoucherActions();
  const editingMaterialId = useVoucherStore(
    useMemo(() => selectEditingRowForItem(stockItemId), [stockItemId]),
  );

  const [pendingDelete, setPendingDelete] = useState<BOMMaterial | null>(null);

  const handleEdit = useCallback(
    (sid: string, mid: string) => {
      actions.startEditRow(sid, mid);
    },
    [actions],
  );

  const requestDelete = useCallback(
    (sid: string, mid: string) => {
      const row = bom.find((b) => b.id === mid);
      if (row) setPendingDelete(row);
    },
    [bom],
  );

  const confirmDelete = useCallback(() => {
    if (!pendingDelete) return;
    actions.deleteBomMaterial(stockItemId, pendingDelete.id);
    setPendingDelete(null);
  }, [actions, pendingDelete, stockItemId]);

  if (bom.length === 0) {
    return (
      <div className="mt-3">
        <EmptyState
          icon={<Layers className="h-4 w-4" />}
          title="No materials yet"
          description="Add raw materials above. Row totals, GST and final price recalculate instantly."
        />
      </div>
    );
  }

  return (
    <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100 text-sm">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2 text-left font-medium">#</th>
              <th className="px-3 py-2 text-left font-medium">Material</th>
              <th className="px-3 py-2 text-right font-medium">Weight</th>
              <th className="px-3 py-2 text-right font-medium">Wastage</th>
              <th className="px-3 py-2 text-right font-medium">Final Wt</th>
              <th className="px-3 py-2 text-right font-medium">Rate</th>
              <th className="px-3 py-2 text-right font-medium">Base Cost</th>
              <th className="px-3 py-2 text-right font-medium">Making</th>
              <th className="px-3 py-2 text-right font-medium">Row Total</th>
              <th className="px-3 py-2 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {bom.map((row, idx) => (
              <BOMTableRow
                key={row.id}
                index={idx}
                stockItemId={stockItemId}
                material={row}
                isEditing={editingMaterialId === row.id}
                onEdit={handleEdit}
                onDelete={requestDelete}
              />
            ))}
          </tbody>
        </table>
      </div>

      <Dialog
        open={pendingDelete !== null}
        title="Delete material?"
        description={
          pendingDelete
            ? `${MATERIAL_LABELS[pendingDelete.materialType]} (${pendingDelete.weight}) will be removed from this BOM. Totals will recalculate.`
            : undefined
        }
        onClose={() => setPendingDelete(null)}
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPendingDelete(null)}
            >
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={confirmDelete}>
              Delete
            </Button>
          </>
        }
      />
    </div>
  );
};

export const BOMTable = memo(BOMTableComponent);
