"use client";

import type { ReactNode } from "react";
import { useHasHydrated } from "@/hooks/useHasHydrated";

/**
 * Renders a stable skeleton during SSR + before Zustand's persist
 * middleware finishes hydrating from LocalStorage, so the rehydrated
 * tree matches the server-rendered HTML.
 */
export const HydrationBoundary = ({ children }: { children: ReactNode }) => {
  const hydrated = useHasHydrated();

  if (!hydrated) {
    return (
      <div className="space-y-3" aria-busy="true" aria-live="polite">
        <div className="h-24 animate-pulse rounded-xl bg-slate-200/60" />
        <div className="h-32 animate-pulse rounded-xl bg-slate-200/60" />
        <div className="h-64 animate-pulse rounded-xl bg-slate-200/60" />
      </div>
    );
  }

  return <>{children}</>;
};
