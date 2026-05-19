"use client";

import { cn } from "@/lib/cn";

export interface SegmentedOption<V extends string> {
  value: V;
  label: string;
}

export interface SegmentedToggleProps<V extends string> {
  value: V;
  options: ReadonlyArray<SegmentedOption<V>>;
  onChange: (next: V) => void;
  ariaLabel?: string;
  className?: string;
}

export const SegmentedToggle = <V extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  className,
}: SegmentedToggleProps<V>) => (
  <div
    role="radiogroup"
    aria-label={ariaLabel}
    className={cn(
      "inline-flex h-9 w-full items-center rounded-md border border-slate-200 bg-slate-50 p-0.5",
      className,
    )}
  >
    {options.map((opt) => {
      const active = opt.value === value;
      return (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={active}
          onClick={() => onChange(opt.value)}
          className={cn(
            "flex-1 rounded-[5px] text-xs font-medium transition-colors h-full",
            active
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:text-slate-700",
          )}
        >
          {opt.label}
        </button>
      );
    })}
  </div>
);
