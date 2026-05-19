/**
 * Core domain types for the ERP Stock & Nested BOM system.
 *
 * The hierarchy is strictly:
 *   Voucher
 *     └── StockItem[]
 *           └── BOMMaterial[]
 */

export type MaterialType = "GOLD_22K" | "GOLD_18K" | "SILVER_925" | "DIAMOND";

export type ItemCategory =
  | "GOLD_RING"
  | "GOLD_NECKLACE"
  | "SILVER_BRACELET"
  | "DIAMOND_ORNAMENTS";

export type MakingChargeType = "FIXED_PER_GRAM" | "PERCENTAGE";

export type WeightUnit = "GRAMS" | "CARATS";

/**
 * A single raw-material row inside a stock item's Bill of Materials.
 * Only raw inputs are persisted — derived numbers come from the
 * calculation engine to keep the store normalized.
 */
export interface BOMMaterial {
  readonly id: string;
  readonly materialType: MaterialType;
  readonly weight: number;
  readonly wastagePercent: number;
  readonly marketRate: number;
  readonly makingChargeType: MakingChargeType;
  readonly makingChargeValue: number;
  readonly createdAt: number;
}

/**
 * Per-row computed numbers — produced by the pure calculation engine,
 * never stored.
 */
export interface BOMRowCalculation {
  readonly totalMaterialWeight: number;
  readonly baseCost: number;
  readonly makingChargeCost: number;
  readonly rowTotalPrice: number;
}

export interface StockItem {
  readonly id: string;
  readonly name: string;
  readonly category: ItemCategory;
  readonly sku: string;
  readonly bom: ReadonlyArray<BOMMaterial>;
  readonly createdAt: number;
}

/**
 * Aggregated numbers for a single stock item — derived from its BOM.
 */
export interface StockItemTotals {
  readonly totalNetWeight: number;
  readonly costPrice: number;
  readonly gstAmount: number;
  readonly finalPrice: number;
  readonly rowCount: number;
}

export interface Voucher {
  readonly voucherNumber: string;
  readonly warehouse: string;
  readonly date: string; // ISO date (YYYY-MM-DD)
}

/**
 * Aggregated numbers across the entire voucher — sum of all stock items.
 */
export interface VoucherTotals {
  readonly itemCount: number;
  readonly grandCost: number;
  readonly grandGst: number;
  readonly grandTotal: number;
  readonly totalWeight: number;
}

/**
 * DTO for the BOM input action line (pre-validation form values).
 */
export interface BOMMaterialDraft {
  materialType: MaterialType | "";
  weight: number | "";
  wastagePercent: number | "";
  makingChargeType: MakingChargeType;
  makingChargeValue: number | "";
}
