import type { ReactNode } from "react";

export const EmptyState = ({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-6 py-10 text-center">
    <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-slate-500 ring-1 ring-slate-200">
      {icon}
    </span>
    <div>
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      {description && (
        <p className="mt-1 text-xs text-slate-500 max-w-sm">{description}</p>
      )}
    </div>
    {action}
  </div>
);
