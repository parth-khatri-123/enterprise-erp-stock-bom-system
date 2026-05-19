"use client";

import { memo, useCallback, useState } from "react";
import { Package, Plus } from "lucide-react";
import { useVoucherStore } from "@/store/voucher-store";
import { selectStockItems } from "@/store/selectors";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { StockItemCard } from "@/components/stock-item/StockItemCard";
import { CreateStockItemDialog } from "@/components/stock-item/CreateStockItemDialog";

/**
 * Renders the list of stock items below the master voucher form.
 *
 * Subscribes only to the `stockItems` array reference — when the user
 * types in the BOM action line, this list does NOT re-render because
 * the array reference is unchanged.
 */
const StockItemListComponent = () => {
  const stockItems = useVoucherStore(selectStockItems);
  const [dialogOpen, setDialogOpen] = useState(false);

  const openDialog = useCallback(() => setDialogOpen(true), []);
  const closeDialog = useCallback((open: boolean) => setDialogOpen(open), []);

  return (
    <section
      aria-label="Stock items"
      className="space-y-3"
    >
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Stock Items</h2>
          <p className="text-[11px] text-slate-500">
            Manage every item on this voucher and its bill of materials.
          </p>
        </div>
        <Button size="sm" onClick={openDialog}>
          <Plus className="h-3.5 w-3.5" /> Create New Stock Item
        </Button>
      </header>

      {stockItems.length === 0 ? (
        <EmptyState
          icon={<Package className="h-4 w-4" />}
          title="No stock items on this voucher yet"
          description="Each item carries its own bill of materials, GST, and final price. Start by creating one."
          action={
            <Button size="sm" onClick={openDialog}>
              <Plus className="h-3.5 w-3.5" /> Create New Stock Item
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {stockItems.map((item) => (
            <StockItemCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <CreateStockItemDialog open={dialogOpen} onOpenChange={closeDialog} />
    </section>
  );
};

export const StockItemList = memo(StockItemListComponent);
