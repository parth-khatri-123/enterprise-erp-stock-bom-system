import { z } from "zod";

export const voucherSchema = z.object({
  voucherNumber: z.string().min(1, "Voucher number is required"),
  warehouse: z.string().min(1, "Please select a warehouse"),
  date: z.string().min(1, "Date is required"),
});

export type VoucherFormValues = z.infer<typeof voucherSchema>;
