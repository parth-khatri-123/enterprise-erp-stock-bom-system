"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles } from "lucide-react";
import {
  stockItemFormSchema,
  type StockItemFormValues,
} from "@/schemas/stock-item";
import type { ItemCategory } from "@/types/domain";
import { CATEGORY_LABELS } from "@/utils/constants";
import { buildSku } from "@/utils/sku";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Label, FieldError } from "@/components/ui/Label";
import { useVoucherActions } from "@/hooks/useVoucherActions";
import { useToast } from "@/components/ui/Toast";

const CATEGORY_OPTIONS = (
  Object.keys(CATEGORY_LABELS) as ItemCategory[]
).map((value) => ({ value, label: CATEGORY_LABELS[value] }));

export interface CreateStockItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateStockItemDialog = ({
  open,
  onOpenChange,
}: CreateStockItemDialogProps) => {
  const actions = useVoucherActions();
  const { notify } = useToast();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isValid },
  } = useForm<StockItemFormValues>({
    resolver: zodResolver(stockItemFormSchema),
    defaultValues: { name: "", category: "GOLD_RING" },
    mode: "onChange",
  });

  const [skuPreview, setSkuPreview] = useState<string>("");
  const category = watch("category");

  // Live SKU preview — uses a single timestamp captured on open so
  // re-renders don't shift the visible value.
  const [previewBase, setPreviewBase] = useState<number | null>(null);
  useEffect(() => {
    if (open) setPreviewBase(Date.now());
  }, [open]);

  useMemo(() => {
    if (previewBase) setSkuPreview(buildSku(category, previewBase));
  }, [category, previewBase]);

  const onSubmit = (values: StockItemFormValues) => {
    actions.createStockItem(values);
    notify({
      tone: "success",
      title: "Stock item created",
      description: `${values.name} added to voucher.`,
    });
    reset({ name: "", category: "GOLD_RING" });
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      title="Create new stock item"
      description="Fill the item details. SKU is generated automatically from the category."
      onClose={() => onOpenChange(false)}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="new-item-name" required>
            Item Name
          </Label>
          <Input
            id="new-item-name"
            placeholder="e.g. Bridal Gold Choker"
            hasError={Boolean(errors.name)}
            autoFocus
            {...register("name")}
          />
          <FieldError message={errors.name?.message} />
        </div>

        <div>
          <Label htmlFor="new-item-category" required>
            Item Category
          </Label>
          <Select
            id="new-item-category"
            options={CATEGORY_OPTIONS}
            hasError={Boolean(errors.category)}
            {...register("category")}
          />
          <FieldError message={errors.category?.message} />
        </div>

        <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-3 py-2">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-slate-500">
            <Sparkles className="h-3 w-3" /> Auto-generated SKU
          </div>
          <code className="mt-0.5 block font-mono text-xs text-slate-800">
            {skuPreview || "—"}
          </code>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={!isValid}>
            Create Item
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
