"use client";

import { memo, useCallback, useMemo } from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { BOMMaterial } from "@/types/domain";
import {
  MAKING_CHARGE_LABELS,
  MATERIAL_LABELS,
  MATERIAL_UNITS,
  WEIGHT_UNIT_SUFFIX,
} from "@/utils/constants";
import { calculateRow } from "@/utils/calculations";
import { formatCurrency, formatNumber } from "@/utils/formatters";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export interface BOMTableRowProps {
  index: number;
  stockItemId: string;
  material: BOMMaterial;
  isEditing: boolean;
  onEdit: (stockItemId: string, materialId: string) => void;
  onDelete: (stockItemId: string, materialId: string) => void;
}

/**
 * A single row in the BOM table.
 *
 * Memoized at the row level + computes its own derived numbers via
 * useMemo. When other rows mutate, this row's `material` reference stays
 * stable and React.memo bails out — exactly the granular re-render
 * profile we want for "no UI lag" with deep nesting.
 */
const BOMTableRowComponent = ({
  index,
  stockItemId,
  material,
  isEditing,
  onEdit,
  onDelete,
}: BOMTableRowProps) => {
  const calc = useMemo(() => calculateRow(material), [material]);
  const unit = WEIGHT_UNIT_SUFFIX[MATERIAL_UNITS[material.materialType]];

  const handleEdit = useCallback(() => {
    onEdit(stockItemId, material.id);
  }, [onEdit, stockItemId, material.id]);

  const handleDelete = useCallback(() => {
    onDelete(stockItemId, material.id);
  }, [onDelete, stockItemId, material.id]);

  return (
    <tr
      className={cn(
        "border-t border-slate-100 transition-colors",
        isEditing ? "bg-amber-50/50" : "hover:bg-slate-50/70",
      )}
    >
      <td className="px-3 py-2 text-xs text-slate-500">{index + 1}</td>
      <td className="px-3 py-2">
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-slate-900">
            {MATERIAL_LABELS[material.materialType]}
          </span>
          <Badge tone="muted" className="mt-0.5 w-fit">
            {MAKING_CHARGE_LABELS[material.makingChargeType]}
          </Badge>
        </div>
      </td>
      <td className="px-3 py-2 text-right text-xs text-slate-700">
        {formatNumber(material.weight)} {unit}
      </td>
      <td className="px-3 py-2 text-right text-xs text-slate-700">
        {formatNumber(material.wastagePercent)}%
      </td>
      <td className="px-3 py-2 text-right text-xs font-medium text-slate-800">
        {formatNumber(calc.totalMaterialWeight)} {unit}
      </td>
      <td className="px-3 py-2 text-right text-xs text-slate-600">
        ₹{formatNumber(material.marketRate)}
      </td>
      <td className="px-3 py-2 text-right text-xs text-slate-700">
        {formatCurrency(calc.baseCost)}
      </td>
      <td className="px-3 py-2 text-right text-xs text-slate-700">
        {formatCurrency(calc.makingChargeCost)}
      </td>
      <td className="px-3 py-2 text-right text-xs font-semibold text-emerald-700">
        {formatCurrency(calc.rowTotalPrice)}
      </td>
      <td className="px-3 py-2">
        <div className="flex items-center justify-end gap-1">
          <Button
            variant={isEditing ? "primary" : "ghost"}
            size="icon"
            onClick={handleEdit}
            aria-label="Edit material"
            title="Load into action line"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            aria-label="Delete material"
            title="Delete row"
            className="text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </td>
    </tr>
  );
};

export const BOMTableRow = memo(BOMTableRowComponent);
