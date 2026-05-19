import type { ItemCategory } from "@/types/domain";
import { CATEGORY_SKU_PREFIX } from "@/utils/constants";

/**
 * Build an auto-SKU for a stock item.
 * Format: <CategoryInitials>-<UnixSeconds>
 *
 * Example: Gold Ring -> "GR-1711649200".
 *
 * Accepts an explicit timestamp so:
 *   - the SKU stays stable for an existing item (re-renders don't shift it)
 *   - tests can produce deterministic output
 */
export const buildSku = (
  category: ItemCategory,
  timestampMs: number = Date.now(),
): string => {
  const prefix = CATEGORY_SKU_PREFIX[category];
  const seconds = Math.floor(timestampMs / 1000);
  return `${prefix}-${seconds}`;
};

/**
 * Generate a sequential voucher number for the session.
 * Backend would own this in production — here it is derived from the
 * timestamp so refreshes don't collide with previously created drafts.
 */
export const buildVoucherNumber = (timestampMs: number = Date.now()): string => {
  const d = new Date(timestampMs);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const tail = String(timestampMs).slice(-5);
  return `V-${year}${month}${day}-${tail}`;
};
