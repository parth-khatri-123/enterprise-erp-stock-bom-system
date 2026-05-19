import type { StockItem, Voucher } from "@/types/domain";
import { buildVoucherNumber } from "@/utils/sku";
import { todayIso } from "@/utils/formatters";

export const buildInitialVoucher = (): Voucher => ({
  voucherNumber: buildVoucherNumber(),
  warehouse: "",
  date: todayIso(),
});

export const initialStockItems: StockItem[] = [];
