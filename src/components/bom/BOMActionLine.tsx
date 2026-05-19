"use client";

import { memo, useCallback, useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save, X } from "lucide-react";
import {
  bomMaterialFormSchema,
  type BOMMaterialFormValues,
} from "@/schemas/bom";
import type {
  BOMMaterial,
  MakingChargeType,
  MaterialType,
} from "@/types/domain";
import {
  MAKING_CHARGE_LABELS,
  MARKET_RATES,
  MATERIAL_LABELS,
  MATERIAL_UNITS,
  WEIGHT_UNIT_SUFFIX,
} from "@/utils/constants";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Label, FieldError } from "@/components/ui/Label";
import { SegmentedToggle } from "@/components/ui/SegmentedToggle";
import { useVoucherActions } from "@/hooks/useVoucherActions";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency } from "@/utils/formatters";
import { calculateRow } from "@/utils/calculations";

const MATERIAL_OPTIONS = (
  Object.keys(MATERIAL_LABELS) as MaterialType[]
).map((value) => ({ value, label: MATERIAL_LABELS[value] }));

const MAKING_CHARGE_OPTIONS: ReadonlyArray<{
  value: MakingChargeType;
  label: string;
}> = [
  { value: "FIXED_PER_GRAM", label: MAKING_CHARGE_LABELS.FIXED_PER_GRAM },
  { value: "PERCENTAGE", label: MAKING_CHARGE_LABELS.PERCENTAGE },
];

const DEFAULT_VALUES: BOMMaterialFormValues = {
  materialType: "GOLD_22K",
  weight: 0,
  wastagePercent: 0,
  makingChargeType: "FIXED_PER_GRAM",
  makingChargeValue: 0,
};

export interface BOMActionLineProps {
  stockItemId: string;
  existingMaterials: ReadonlyArray<BOMMaterial>;
  editingMaterial: BOMMaterial | null;
}

/**
 * The "Active Input Action Line" sitting above the BOM table.
 *
 * Lives in its own form instance (RHF), so typing in any field only
 * re-renders this component — never the parent stock item card or
 * the saved BOM table rows.
 *
 * Memoized at the top level; parent passes only stable references.
 */
const BOMActionLineComponent = ({
  stockItemId,
  existingMaterials,
  editingMaterial,
}: BOMActionLineProps) => {
  const actions = useVoucherActions();
  const { notify } = useToast();

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<BOMMaterialFormValues>({
    resolver: zodResolver(bomMaterialFormSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onChange",
  });

  const materialType = watch("materialType");
  const weight = watch("weight");
  const wastagePercent = watch("wastagePercent");
  const makingChargeType = watch("makingChargeType");
  const makingChargeValue = watch("makingChargeValue");

  const liveMarketRate = MARKET_RATES[materialType];
  const weightUnit = WEIGHT_UNIT_SUFFIX[MATERIAL_UNITS[materialType]];

  // Sync form when entering / leaving edit mode.
  useEffect(() => {
    if (editingMaterial) {
      reset({
        materialType: editingMaterial.materialType,
        weight: editingMaterial.weight,
        wastagePercent: editingMaterial.wastagePercent,
        makingChargeType: editingMaterial.makingChargeType,
        makingChargeValue: editingMaterial.makingChargeValue,
      });
    } else {
      reset(DEFAULT_VALUES);
    }
  }, [editingMaterial, reset]);

  // Live row preview — pure math, no state writes.
  const livePreview = useMemo(() => {
    const w = Number(weight);
    const wp = Number(wastagePercent);
    const mcv = Number(makingChargeValue);
    if (!w || w <= 0 || !Number.isFinite(w)) return null;
    return calculateRow({
      id: "preview",
      materialType,
      weight: w,
      wastagePercent: Number.isFinite(wp) ? wp : 0,
      marketRate: liveMarketRate,
      makingChargeType,
      makingChargeValue: Number.isFinite(mcv) ? mcv : 0,
      createdAt: 0,
    });
  }, [
    materialType,
    weight,
    wastagePercent,
    makingChargeType,
    makingChargeValue,
    liveMarketRate,
  ]);

  // Duplicate guard — excluded for the row currently being edited.
  const duplicateExists = useMemo(() => {
    return existingMaterials.some(
      (m) =>
        m.materialType === materialType &&
        (!editingMaterial || m.id !== editingMaterial.id),
    );
  }, [existingMaterials, materialType, editingMaterial]);

  const onSubmit = useCallback(
    (values: BOMMaterialFormValues) => {
      if (duplicateExists) {
        notify({
          tone: "warning",
          title: "Duplicate material",
          description: `${MATERIAL_LABELS[values.materialType]} already exists in this BOM. Update the existing row instead.`,
        });
        return;
      }

      if (editingMaterial) {
        actions.updateBomMaterial(stockItemId, editingMaterial.id, {
          ...values,
          marketRate: MARKET_RATES[values.materialType],
        });
        actions.stopEditRow();
        notify({ tone: "success", title: "Material updated" });
      } else {
        actions.addBomMaterial(stockItemId, {
          ...values,
          marketRate: MARKET_RATES[values.materialType],
        });
        notify({ tone: "success", title: "Material added to BOM" });
      }

      reset(DEFAULT_VALUES);
    },
    [
      duplicateExists,
      editingMaterial,
      actions,
      stockItemId,
      notify,
      reset,
    ],
  );

  const cancelEdit = useCallback(() => {
    actions.stopEditRow();
    reset(DEFAULT_VALUES);
  }, [actions, reset]);

  const wastageOverLimit =
    typeof errors.wastagePercent?.message === "string" &&
    errors.wastagePercent.message.toLowerCase().includes("industry standard");

  const isEditing = Boolean(editingMaterial);
  const isAddDisabled = wastageOverLimit;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
      aria-label="BOM input action line"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-2">
          <Label htmlFor={`mat-${stockItemId}`} required>
            Material
          </Label>
          <Select
            id={`mat-${stockItemId}`}
            options={MATERIAL_OPTIONS}
            hasError={Boolean(errors.materialType)}
            {...register("materialType")}
          />
          {duplicateExists && (
            <p className="mt-1 text-[11px] font-medium text-amber-700">
              Already in BOM — submit will be blocked.
            </p>
          )}
        </div>

        <div className="lg:col-span-2">
          <Label htmlFor={`wt-${stockItemId}`} required>
            Weight ({weightUnit})
          </Label>
          <Input
            id={`wt-${stockItemId}`}
            type="number"
            inputMode="decimal"
            step="0.001"
            min="0"
            hasError={Boolean(errors.weight)}
            {...register("weight", { valueAsNumber: true })}
          />
          <FieldError message={errors.weight?.message} />
        </div>

        <div className="lg:col-span-2">
          <Label htmlFor={`ws-${stockItemId}`} required>
            Wastage %
          </Label>
          <Input
            id={`ws-${stockItemId}`}
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            max="100"
            hasError={Boolean(errors.wastagePercent)}
            {...register("wastagePercent", { valueAsNumber: true })}
          />
          <FieldError message={errors.wastagePercent?.message} />
        </div>

        <div className="lg:col-span-2">
          <Label>Market Rate</Label>
          <Input
            value={liveMarketRate.toString()}
            readOnly
            disabled
            aria-label="Live market rate"
          />
          <p className="mt-1 text-[10px] text-slate-500">
            ₹/{weightUnit} • auto-fetched
          </p>
        </div>

        <div className="lg:col-span-2">
          <Label>Making Charge Type</Label>
          <Controller
            control={control}
            name="makingChargeType"
            render={({ field }) => (
              <SegmentedToggle
                value={field.value}
                onChange={(v) => {
                  field.onChange(v);
                  setValue("makingChargeValue", 0, { shouldValidate: false });
                }}
                options={MAKING_CHARGE_OPTIONS}
                ariaLabel="Making charge type"
              />
            )}
          />
        </div>

        <div className="lg:col-span-2">
          <Label htmlFor={`mcv-${stockItemId}`} required>
            {makingChargeType === "FIXED_PER_GRAM"
              ? `Charge (₹/${weightUnit})`
              : "Charge (%)"}
          </Label>
          <Input
            id={`mcv-${stockItemId}`}
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            hasError={Boolean(errors.makingChargeValue)}
            {...register("makingChargeValue", { valueAsNumber: true })}
          />
          <FieldError message={errors.makingChargeValue?.message} />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-slate-600">
          {livePreview ? (
            <>
              <span>
                Net wt:{" "}
                <span className="font-semibold text-slate-900">
                  {livePreview.totalMaterialWeight} {weightUnit}
                </span>
              </span>
              <span>
                Base:{" "}
                <span className="font-semibold text-slate-900">
                  {formatCurrency(livePreview.baseCost)}
                </span>
              </span>
              <span>
                Making:{" "}
                <span className="font-semibold text-slate-900">
                  {formatCurrency(livePreview.makingChargeCost)}
                </span>
              </span>
              <span>
                Row total:{" "}
                <span className="font-semibold text-emerald-700">
                  {formatCurrency(livePreview.rowTotalPrice)}
                </span>
              </span>
            </>
          ) : (
            <span className="text-slate-400">
              Enter a weight to preview row totals
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isEditing && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={cancelEdit}
            >
              <X className="h-3.5 w-3.5" /> Cancel
            </Button>
          )}
          <Button
            type="submit"
            size="sm"
            disabled={isAddDisabled}
            variant={isEditing ? "primary" : "primary"}
            title={
              isAddDisabled
                ? "Wastage cannot exceed industry standard of 20%"
                : undefined
            }
          >
            {isEditing ? (
              <>
                <Save className="h-3.5 w-3.5" />
                Update Material
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Add Material
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
};

export const BOMActionLine = memo(BOMActionLineComponent);
