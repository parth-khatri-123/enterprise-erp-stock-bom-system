import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export const Card = ({
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "rounded-xl border border-slate-200 bg-white shadow-sm",
      className,
    )}
    {...rest}
  />
);

export const CardHeader = ({
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4",
      className,
    )}
    {...rest}
  />
);

export const CardTitle = ({
  children,
  className,
  icon,
}: {
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
}) => (
  <div className="flex items-center gap-2">
    {icon && (
      <span className="grid h-7 w-7 place-items-center rounded-md bg-slate-100 text-slate-700">
        {icon}
      </span>
    )}
    <h3 className={cn("text-sm font-semibold text-slate-900", className)}>
      {children}
    </h3>
  </div>
);

export const CardBody = ({
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("px-5 py-4", className)} {...rest} />
);

export const CardFooter = ({
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-3",
      className,
    )}
    {...rest}
  />
);
