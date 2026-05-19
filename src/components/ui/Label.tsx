import type { LabelHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export const Label = ({
  className,
  children,
  required,
  ...rest
}: LabelHTMLAttributes<HTMLLabelElement> & {
  required?: boolean;
  children: ReactNode;
}) => (
  <label
    className={cn(
      "mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-500",
      className,
    )}
    {...rest}
  >
    {children}
    {required && <span className="ml-0.5 text-rose-500">*</span>}
  </label>
);

export const FieldError = ({ message }: { message?: string }) =>
  message ? (
    <p className="mt-1 text-[11px] font-medium text-rose-600">{message}</p>
  ) : null;
