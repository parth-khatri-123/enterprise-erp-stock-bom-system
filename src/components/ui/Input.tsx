"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError, type = "text", ...rest }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "h-9 w-full rounded-md border bg-white px-3 text-sm text-slate-900",
        "placeholder:text-slate-400 transition-colors",
        "focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-900",
        "disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed",
        hasError
          ? "border-rose-500 focus:border-rose-600 focus:ring-rose-500/20"
          : "border-slate-200 hover:border-slate-300",
        className,
      )}
      {...rest}
    />
  ),
);
Input.displayName = "Input";
