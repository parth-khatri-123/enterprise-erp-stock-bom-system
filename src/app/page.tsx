import { AppHeader } from "@/components/shared/AppHeader";
import { HydrationBoundary } from "@/components/shared/HydrationBoundary";
import { VoucherMasterForm } from "@/components/voucher/VoucherMasterForm";
import { GlobalVoucherSummary } from "@/components/summary/GlobalVoucherSummary";
import { StockItemList } from "@/components/stock-item/StockItemList";

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="space-y-5">
          <HydrationBoundary>
            <VoucherMasterForm />
            <GlobalVoucherSummary />
            <StockItemList />
          </HydrationBoundary>
        </div>
      </main>
      <footer className="mx-auto w-full max-w-7xl px-4 pb-6 text-[10px] text-slate-400 sm:px-6">
        Atelier ERP · Built with Next.js · Zustand-powered nested CRUD
      </footer>
    </div>
  );
}
