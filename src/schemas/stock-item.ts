import { z } from "zod";

export const itemCategorySchema = z.enum([
  "GOLD_RING",
  "GOLD_NECKLACE",
  "SILVER_BRACELET",
  "DIAMOND_ORNAMENTS",
]);

export const stockItemFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Item name must be at least 2 characters")
    .max(80, "Item name is too long"),
  category: itemCategorySchema,
});

export type StockItemFormValues = z.infer<typeof stockItemFormSchema>;
