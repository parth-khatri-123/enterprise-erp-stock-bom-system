"use client";

import { memo, useCallback, useState } from "react";
import { ChevronDown, Pencil, Trash2 } from "lucide-react";
import type { ItemCategory, StockItem } from "@/types/domain";
import { CATEGORY_LABELS } from "@/utils/constants";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Dialog } from "@/components/ui/Dialog";
import { StockItemSummary } from "@/components/stock-item/StockItemSummary";
import { useVoucherActions } from "@/hooks/useVoucherActions";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

const CATEGORY_OPTIONS = (
  Object.keys(CATEGORY_LABELS) as ItemCategory[]
).map((value) => ({ value, label: CATEGORY_LABELS[value] }));

export interface StockItemHeaderProps {
  item: StockItem;
  isExpanded: boolean;
  onToggle: (id: string) => void;
}

/**
 * Accordion header for a single stock item.
 * Owns lightweight local UI state for inline name/category editing
 * and the delete confirmation dialog.
 */
const StockItemHeaderComponent = ({
  item,
  isExpanded,
  onToggle,
}: StockItemHeaderProps) => {
  const actions = useVoucherActions();
  const { notify } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(item.name);
  const [draftCategory, setDraftCategory] = useState<ItemCategory>(item.category);
  const [pendingDelete, setPendingDelete] = useState(false);

  const handleToggle = useCallback(() => {
    onToggle(item.id);
  }, [onToggle, item.id]);

  const startEdit = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setDraftName(item.name);
    setDraftCategory(item.category);
    setIsEditing(true);
  }, [item.name, item.category]);

  const cancelEdit = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsEditing(false);
  }, []);

  const saveEdit = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (draftName.trim().length < 2) {
        notify({
          tone: "error",
          title: "Invalid name",
          description: "Item name must be at least 2 characters.",
        });
        return;
      }
      actions.updateStockItem(item.id, {
        name: draftName,
        category: draftCategory,
      });
      setIsEditing(false);
      notify({ tone: "success", title: "Stock item updated" });
    },
    [actions, draftName, draftCategory, item.id, notify],
  );

  const requestDelete = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setPendingDelete(true);
  }, []);

  const confirmDelete = useCallback(() => {
    actions.deleteStockItem(item.id);
    setPendingDelete(false);
    notify({ tone: "info", title: "Stock item deleted" });
  }, [actions, item.id, notify]);

  return (
    <>
      <div
        className="flex flex-col gap-3 px-5 py-3 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center"
        role="group"
      >
        <div className="flex flex-1 items-start gap-3">
          <button
            type="button"
            onClick={handleToggle}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? "Collapse item" : "Expand item"}
            className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/15"
          >
            <ChevronDown
              className={cn(
                "h-4 w-4 transition-transform",
                isExpanded && "rotate-180",
              )}
            />
          </button>
          {isEditing ? (
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              <Input
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Item name"
                className="sm:max-w-xs"
                autoFocus
              />
              <Select
                value={draftCategory}
                onChange={(e) =>
                  setDraftCategory(e.target.value as ItemCategory)
                }
                options={CATEGORY_OPTIONS}
                className="sm:max-w-xs"
              />
              <div className="flex gap-1">
                <Button size="sm" onClick={saveEdit}>
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={cancelEdit}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleToggle}
              className="flex flex-1 flex-col text-left focus-visible:outline-none"
              aria-label={`${isExpanded ? "Collapse" : "Expand"} ${item.name || "stock item"}`}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {item.name || (
                    <span className="italic text-slate-400">Unnamed item</span>
                  )}
                </span>
                <Badge tone="info">{CATEGORY_LABELS[item.category]}</Badge>
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                <span>SKU:</span>
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
                  {item.sku}
                </code>
              </div>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <StockItemSummary stockItemId={item.id} />
          <div className="flex items-center gap-1">
            {!isEditing && (
              <Button
                variant="ghost"
                size="icon"
                onClick={startEdit}
                aria-label="Edit stock item"
                title="Edit item name & category"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={requestDelete}
              aria-label="Delete stock item"
              title="Delete item"
              className="text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <Dialog
        open={pendingDelete}
        title="Delete stock item?"
        description={`"${item.name}" and its ${item.bom.length} BOM row${item.bom.length === 1 ? "" : "s"} will be removed.`}
        onClose={() => setPendingDelete(false)}
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPendingDelete(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={confirmDelete}>
              Delete item
            </Button>
          </>
        }
      />
    </>
  );
};

export const StockItemHeader = memo(StockItemHeaderComponent);
