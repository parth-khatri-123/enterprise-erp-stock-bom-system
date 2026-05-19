import { z } from "zod";
import { MAX_WASTAGE_PERCENT } from "@/utils/constants";

export const materialTypeSchema = z.enum([
  "GOLD_22K",
  "GOLD_18K",
  "SILVER_925",
  "DIAMOND",
]);

export const makingChargeTypeSchema = z.enum([
  "FIXED_PER_GRAM",
  "PERCENTAGE",
]);

/**
 * Schema for the BOM input action line.
 *
 * Notes:
 *   - `> 0` everywhere — assessment forbids zero/negative.
 *   - Wastage hard cap of 20%.
 *   - Market rate is sourced from the lookup, not user input, but is
 *     still validated here because it is part of the row payload.
 */
export const bomMaterialFormSchema = z.object({
  materialType: materialTypeSchema,
  weight: z
    .number({ message: "Weight is required" })
    .positive("Weight must be greater than 0")
    .finite("Weight must be a valid number"),
  wastagePercent: z
    .number({ message: "Wastage is required" })
    .positive("Wastage must be greater than 0")
    .max(
      MAX_WASTAGE_PERCENT,
      `Wastage cannot exceed industry standard of ${MAX_WASTAGE_PERCENT}%`,
    ),
  makingChargeType: makingChargeTypeSchema,
  makingChargeValue: z
    .number({ message: "Making charge value is required" })
    .positive("Making charge must be greater than 0"),
});

export type BOMMaterialFormValues = z.infer<typeof bomMaterialFormSchema>;
