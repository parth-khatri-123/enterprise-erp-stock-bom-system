import { Gem } from "lucide-react";

export const AppHeader = () => (
  <header className="border-b border-slate-200 bg-white">
    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
      <div className="flex items-center gap-2.5">
        <span className="grid h-8 w-8 place-items-center rounded-md bg-slate-900 text-white">
          <Gem className="h-4 w-4" />
        </span>
        <div>
          <h1 className="text-sm font-semibold text-slate-900">
            Atelier ERP
          </h1>
          <p className="text-[11px] text-slate-500 leading-tight">
            Stock Voucher · Nested BOM Engine
          </p>
        </div>
      </div>
      <div className="hidden items-center gap-2 text-[11px] text-slate-500 sm:flex">
        <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Auto-saved to local storage
      </div>
    </div>
  </header>
);
