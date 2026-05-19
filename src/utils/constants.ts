import type {
  ItemCategory,
  MakingChargeType,
  MaterialType,
  WeightUnit,
} from "@/types/domain";

/**
 * Live market rates for raw materials.
 * Gold/Silver: ₹ per gram. Diamond: ₹ per carat.
 *
 * In a real ERP these would come from a feed; for this assessment
 * they are deterministic constants so calculations stay verifiable.
 */
export const MARKET_RATES: Readonly<Record<MaterialType, number>> = {
  GOLD_22K: 7000,
  GOLD_18K: 5800,
  SILVER_925: 90,
  DIAMOND: 60000,
};

export const MATERIAL_LABELS: Readonly<Record<MaterialType, string>> = {
  GOLD_22K: "Gold 22k",
  GOLD_18K: "Gold 18k",
  SILVER_925: "Silver 925",
  DIAMOND: "Diamond",
};

export const MATERIAL_UNITS: Readonly<Record<MaterialType, WeightUnit>> = {
  GOLD_22K: "GRAMS",
  GOLD_18K: "GRAMS",
  SILVER_925: "GRAMS",
  DIAMOND: "CARATS",
};

export const WEIGHT_UNIT_SUFFIX: Readonly<Record<WeightUnit, string>> = {
  GRAMS: "gm",
  CARATS: "ct",
};

export const CATEGORY_LABELS: Readonly<Record<ItemCategory, string>> = {
  GOLD_RING: "Gold Ring",
  GOLD_NECKLACE: "Gold Necklace",
  SILVER_BRACELET: "Silver Bracelet",
  DIAMOND_ORNAMENTS: "Diamond Ornaments",
};

/**
 * Initials used for SKU prefix.
 * Rule: first letter of each significant word in the category name.
 */
export const CATEGORY_SKU_PREFIX: Readonly<Record<ItemCategory, string>> = {
  GOLD_RING: "GR",
  GOLD_NECKLACE: "GN",
  SILVER_BRACELET: "SB",
  DIAMOND_ORNAMENTS: "DO",
};

export const MAKING_CHARGE_LABELS: Readonly<Record<MakingChargeType, string>> = {
  FIXED_PER_GRAM: "Fixed / gram",
  PERCENTAGE: "% of base cost",
};

export const WAREHOUSE_OPTIONS = [
  "Mumbai - Main",
  "Surat - Workshop",
  "Delhi - Showroom",
  "Bangalore - Outlet",
  "Jaipur - Vault",
] as const;

export const GST_RATE = 0.03;
export const MAX_WASTAGE_PERCENT = 20;
export const PERSISTED_STORE_KEY = "erp-voucher-store-v1";
