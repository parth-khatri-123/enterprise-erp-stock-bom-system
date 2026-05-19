import type { MaterialType } from "@/types/domain";
import { MATERIAL_UNITS, WEIGHT_UNIT_SUFFIX } from "@/utils/constants";

const INR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const NUMBER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 3,
});

export const formatCurrency = (value: number): string => INR.format(value);

export const formatWeight = (
  value: number,
  materialType: MaterialType,
): string => {
  const unit = WEIGHT_UNIT_SUFFIX[MATERIAL_UNITS[materialType]];
  return `${NUMBER.format(value)} ${unit}`;
};

export const formatNumber = (value: number): string => NUMBER.format(value);

export const formatPercent = (value: number): string =>
  `${NUMBER.format(value)}%`;

export const formatDate = (iso: string): string => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
};

export const todayIso = (): string => new Date().toISOString().slice(0, 10);
