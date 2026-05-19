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
 * Empty-input tolerant number field.
 *
 * React Hook Form with `valueAsNumber: true` passes `NaN` when the user
 * clears the field. We treat that as "missing" rather than "invalid",
 * so the field starts truly empty (no `0` baseline) and the validator
 * surfaces a clean "required" message until a number is typed.
 */
const numericField = (label: string) =>
  z
    .number({ message: `${label} is required` })
    .refine((v) => Number.isFinite(v), { message: `${label} is required` });

/**
 * Schema for the BOM input action line.
 *
 * Rules from the assessment:
 *   - All numeric fields strictly > 0 (no negatives, no zero).
 *   - Wastage hard cap of 20%.
 *   - Material must be selected (no default — placeholder until picked).
 */
export const bomMaterialFormSchema = z.object({
  materialType: materialTypeSchema.refine(
    (v): v is z.infer<typeof materialTypeSchema> => Boolean(v),
    { message: "Material is required" },
  ),
  weight: numericField("Weight").positive("Weight must be greater than 0"),
  wastagePercent: numericField("Wastage")
    .positive("Wastage must be greater than 0")
    .max(
      MAX_WASTAGE_PERCENT,
      `Wastage cannot exceed industry standard of ${MAX_WASTAGE_PERCENT}%`,
    ),
  makingChargeType: makingChargeTypeSchema,
  makingChargeValue: numericField("Making charge").positive(
    "Making charge must be greater than 0",
  ),
});

export type BOMMaterialFormValues = z.infer<typeof bomMaterialFormSchema>;
