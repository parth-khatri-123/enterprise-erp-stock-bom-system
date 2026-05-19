"use client";

import { forwardRef, type SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SelectOption<V extends string = string> {
  value: V;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: ReadonlyArray<SelectOption>;
  placeholder?: string;
  hasError?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ options, placeholder, hasError, className, value, ...rest }, ref) => {
    const showingPlaceholder =
      placeholder !== undefined && (value === "" || value === undefined);
    return (
      <div className="relative">
        <select
          ref={ref}
          value={value ?? (placeholder !== undefined ? "" : undefined)}
          className={cn(
            "h-9 w-full appearance-none rounded-md border bg-white pl-3 pr-8 text-sm",
            "focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900",
            "disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed",
            showingPlaceholder ? "text-slate-400" : "text-slate-900",
            hasError
              ? "border-rose-500"
              : "border-slate-200 hover:border-slate-300",
            className,
          )}
          {...rest}
        >
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden
        />
      </div>
    );
  },
);
Select.displayName = "Select";
