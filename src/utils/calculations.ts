import type {
  BOMMaterial,
  BOMRowCalculation,
  StockItem,
  StockItemTotals,
  VoucherTotals,
} from "@/types/domain";
import { GST_RATE, MARKET_RATES } from "@/utils/constants";

/**
 * Pure calculation engine.
 *
 * All math is centralized here so:
 *   - JSX never embeds business logic
 *   - selectors / hooks can memoize over stable inputs
 *   - logic is unit-testable in isolation
 */

/** Look up the live market rate for a material type. */
export const getMarketRate = (
  materialType: BOMMaterial["materialType"],
): number => MARKET_RATES[materialType];

/** Round to 2 decimals — currency-safe enough for display & totals. */
const round2 = (value: number): number => Math.round(value * 100) / 100;

/**
 * Compute the per-row derived figures for a single BOM material.
 * Pure, deterministic, side-effect free.
 */
export const calculateRow = (material: BOMMaterial): BOMRowCalculation => {
  const { weight, wastagePercent, marketRate, makingChargeType, makingChargeValue } =
    material;

  const totalMaterialWeight = weight + (weight * wastagePercent) / 100;
  const baseCost = totalMaterialWeight * marketRate;

  const makingChargeCost =
    makingChargeType === "FIXED_PER_GRAM"
      ? weight * makingChargeValue
      : (baseCost * makingChargeValue) / 100;

  const rowTotalPrice = baseCost + makingChargeCost;

  return {
    totalMaterialWeight: round2(totalMaterialWeight),
    baseCost: round2(baseCost),
    makingChargeCost: round2(makingChargeCost),
    rowTotalPrice: round2(rowTotalPrice),
  };
};

/**
 * Aggregate all BOM rows up to the parent stock item.
 */
export const calculateStockItemTotals = (
  bom: ReadonlyArray<BOMMaterial>,
): StockItemTotals => {
  let totalNetWeight = 0;
  let costPrice = 0;

  for (const row of bom) {
    const calc = calculateRow(row);
    totalNetWeight += calc.totalMaterialWeight;
    costPrice += calc.rowTotalPrice;
  }

  const gstAmount = costPrice * GST_RATE;
  const finalPrice = costPrice + gstAmount;

  return {
    totalNetWeight: round2(totalNetWeight),
    costPrice: round2(costPrice),
    gstAmount: round2(gstAmount),
    finalPrice: round2(finalPrice),
    rowCount: bom.length,
  };
};

/**
 * Aggregate every stock item up to the voucher level.
 */
export const calculateVoucherTotals = (
  stockItems: ReadonlyArray<StockItem>,
): VoucherTotals => {
  let grandCost = 0;
  let grandGst = 0;
  let grandTotal = 0;
  let totalWeight = 0;

  for (const item of stockItems) {
    const itemTotals = calculateStockItemTotals(item.bom);
    grandCost += itemTotals.costPrice;
    grandGst += itemTotals.gstAmount;
    grandTotal += itemTotals.finalPrice;
    totalWeight += itemTotals.totalNetWeight;
  }

  return {
    itemCount: stockItems.length,
    grandCost: round2(grandCost),
    grandGst: round2(grandGst),
    grandTotal: round2(grandTotal),
    totalWeight: round2(totalWeight),
  };
};
