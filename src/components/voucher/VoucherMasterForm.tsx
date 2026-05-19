"use client";

import { memo, useCallback } from "react";
import { CalendarDays, Factory, Hash, RefreshCw } from "lucide-react";
import { useVoucherStore, useVoucherStoreShallow } from "@/store/voucher-store";
import { selectVoucher } from "@/store/selectors";
import { useVoucherActions } from "@/hooks/useVoucherActions";
import { WAREHOUSE_OPTIONS } from "@/utils/constants";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Label } from "@/components/ui/Label";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { buildVoucherNumber } from "@/utils/sku";

const WAREHOUSE_OPTIONS_LIST = WAREHOUSE_OPTIONS.map((w) => ({
  value: w,
  label: w,
}));

/**
 * Master voucher form. Inputs are uncontrolled-from-React's-perspective:
 * each change writes to Zustand and reads back via a shallow selector,
 * so the form is fully consistent with store state.
 *
 * Because this card only subscribes to `voucher` (a flat object), it
 * does NOT re-render when stock items or BOM rows change.
 */
const VoucherMasterFormComponent = () => {
  const voucher = useVoucherStoreShallow(selectVoucher);
  const actions = useVoucherActions();
  const { notify } = useToast();

  const regenerate = useCallback(() => {
    actions.setVoucherNumber(buildVoucherNumber());
    notify({ tone: "info", title: "Voucher number regenerated" });
  }, [actions, notify]);

  const resetVoucher = useCallback(() => {
    if (
      typeof window !== "undefined" &&
      window.confirm("Clear the entire voucher? This cannot be undone.")
    ) {
      actions.resetVoucher();
      notify({ tone: "info", title: "Voucher cleared" });
    }
  }, [actions, notify]);

  return (
    <Card>
      <CardHeader>
        <CardTitle icon={<Factory className="h-4 w-4" />}>
          Master Voucher
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={resetVoucher}
          title="Reset voucher"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Reset
        </Button>
      </CardHeader>
      <CardBody className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <Label htmlFor="voucher-number" required>
            Voucher Number
          </Label>
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <Hash className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                id="voucher-number"
                value={voucher.voucherNumber}
                onChange={(e) => actions.setVoucherNumber(e.target.value)}
                className="pl-7 font-mono"
              />
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={regenerate}
              title="Regenerate"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div>
          <Label htmlFor="voucher-warehouse" required>
            Warehouse / Location
          </Label>
          <Select
            id="voucher-warehouse"
            value={voucher.warehouse}
            onChange={(e) => actions.setWarehouse(e.target.value)}
            options={WAREHOUSE_OPTIONS_LIST}
            placeholder="Select warehouse…"
          />
        </div>

        <div>
          <Label htmlFor="voucher-date" required>
            Date
          </Label>
          <div className="relative">
            <CalendarDays className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              id="voucher-date"
              type="date"
              value={voucher.date}
              onChange={(e) => actions.setDate(e.target.value)}
              className="pl-7"
            />
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

export const VoucherMasterForm = memo(VoucherMasterFormComponent);
