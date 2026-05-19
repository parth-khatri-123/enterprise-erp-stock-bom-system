"use client";

import { memo, useCallback, useEffect, useMemo } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";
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

/**
 * The form's *input* shape — what RHF actually carries while the user
 * is typing. Material starts as `""` (placeholder) and number fields
 * carry `NaN` for empty inputs so they render as blank rather than `0`.
 *
 * Zod's resolver narrows this into the strict {@link BOMMaterialFormValues}
 * on submit, which is what consumers see in `onSubmit`.
 */
interface BOMActionLineInput {
  materialType: MaterialType | "";
  weight: number;
  wastagePercent: number;
  makingChargeType: MakingChargeType;
  makingChargeValue: number;
}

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

const EMPTY_VALUES: BOMActionLineInput = {
  materialType: "",
  weight: Number.NaN,
  wastagePercent: Number.NaN,
  makingChargeType: "FIXED_PER_GRAM",
  makingChargeValue: Number.NaN,
};

/**
 * RHF uses `Number(value)` when `valueAsNumber: true` and the input is
 * empty — that yields `0`, which we don't want. This helper rewrites the
 * blur-time value to `NaN` for empty strings so the field renders blank.
 */
const numberFromEvent = (
  e: React.ChangeEvent<HTMLInputElement>,
): number => {
  const raw = e.target.value;
  if (raw === "") return Number.NaN;
  const n = Number(raw);
  return Number.isFinite(n) ? n : Number.NaN;
};

/** Render `NaN` as `""` in the controlled input. */
const displayNumber = (value: number): string | number =>
  Number.isFinite(value) ? value : "";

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
    handleSubmit,
    control,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<BOMActionLineInput, unknown, BOMMaterialFormValues>({
    resolver: zodResolver(bomMaterialFormSchema) as unknown as Resolver<
      BOMActionLineInput,
      unknown,
      BOMMaterialFormValues
    >,
    defaultValues: EMPTY_VALUES,
    mode: "onChange",
  });

  const materialType = watch("materialType");
  const weight = watch("weight");
  const wastagePercent = watch("wastagePercent");
  const makingChargeType = watch("makingChargeType");
  const makingChargeValue = watch("makingChargeValue");

  const hasMaterial = materialType !== "";
  const liveMarketRate = hasMaterial ? MARKET_RATES[materialType] : 0;
  const weightUnit = hasMaterial
    ? WEIGHT_UNIT_SUFFIX[MATERIAL_UNITS[materialType]]
    : "gm";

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
      reset(EMPTY_VALUES);
    }
  }, [editingMaterial, reset]);

  // Live row preview — pure math, no state writes.
  const livePreview = useMemo(() => {
    if (!hasMaterial) return null;
    if (!Number.isFinite(weight) || weight <= 0) return null;
    return calculateRow({
      id: "preview",
      materialType,
      weight,
      wastagePercent: Number.isFinite(wastagePercent) ? wastagePercent : 0,
      marketRate: liveMarketRate,
      makingChargeType,
      makingChargeValue: Number.isFinite(makingChargeValue)
        ? makingChargeValue
        : 0,
      createdAt: 0,
    });
  }, [
    hasMaterial,
    materialType,
    weight,
    wastagePercent,
    makingChargeType,
    makingChargeValue,
    liveMarketRate,
  ]);

  // Duplicate guard — only meaningful once a real material is selected,
  // and never against the row currently being edited.
  const duplicateExists = useMemo(() => {
    if (!hasMaterial) return false;
    return existingMaterials.some(
      (m) =>
        m.materialType === materialType &&
        (!editingMaterial || m.id !== editingMaterial.id),
    );
  }, [hasMaterial, existingMaterials, materialType, editingMaterial]);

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

      reset(EMPTY_VALUES);
    },
    [duplicateExists, editingMaterial, actions, stockItemId, notify, reset],
  );

  const cancelEdit = useCallback(() => {
    actions.stopEditRow();
    reset(EMPTY_VALUES);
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
          <Controller
            control={control}
            name="materialType"
            render={({ field }) => (
              <Select
                id={`mat-${stockItemId}`}
                options={MATERIAL_OPTIONS}
                placeholder="Select material…"
                hasError={Boolean(errors.materialType)}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name={field.name}
              />
            )}
          />
          {duplicateExists ? (
            <p className="mt-1 text-[11px] font-medium text-amber-700">
              Already in BOM — submit will be blocked.
            </p>
          ) : (
            <FieldError message={errors.materialType?.message} />
          )}
        </div>

        <div className="lg:col-span-2">
          <Label htmlFor={`wt-${stockItemId}`} required>
            Weight ({weightUnit})
          </Label>
          <Controller
            control={control}
            name="weight"
            render={({ field }) => (
              <Input
                id={`wt-${stockItemId}`}
                type="number"
                inputMode="decimal"
                step="0.001"
                min="0"
                placeholder="0.000"
                hasError={Boolean(errors.weight)}
                value={displayNumber(field.value)}
                onChange={(e) => field.onChange(numberFromEvent(e))}
                onBlur={field.onBlur}
                name={field.name}
              />
            )}
          />
          <FieldError message={errors.weight?.message} />
        </div>

        <div className="lg:col-span-2">
          <Label htmlFor={`ws-${stockItemId}`} required>
            Wastage %
          </Label>
          <Controller
            control={control}
            name="wastagePercent"
            render={({ field }) => (
              <Input
                id={`ws-${stockItemId}`}
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                max="100"
                placeholder="0.00"
                hasError={Boolean(errors.wastagePercent)}
                value={displayNumber(field.value)}
                onChange={(e) => field.onChange(numberFromEvent(e))}
                onBlur={field.onBlur}
                name={field.name}
              />
            )}
          />
          <FieldError message={errors.wastagePercent?.message} />
        </div>

        <div className="lg:col-span-2">
          <Label>Market Rate</Label>
          <Input
            value={hasMaterial ? liveMarketRate.toString() : ""}
            placeholder="—"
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
                  setValue("makingChargeValue", Number.NaN, {
                    shouldValidate: false,
                  });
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
          <Controller
            control={control}
            name="makingChargeValue"
            render={({ field }) => (
              <Input
                id={`mcv-${stockItemId}`}
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0"
                placeholder="0.00"
                hasError={Boolean(errors.makingChargeValue)}
                value={displayNumber(field.value)}
                onChange={(e) => field.onChange(numberFromEvent(e))}
                onBlur={field.onBlur}
                name={field.name}
              />
            )}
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
              {hasMaterial
                ? "Enter a weight to preview row totals"
                : "Pick a material to begin"}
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
