"use client";

import { useEffect, useState } from "react";
import { useVoucherStore } from "@/store/voucher-store";

/**
 * Tracks Zustand persist rehydration so we can render a stable shell
 * during SSR and avoid hydration mismatches.
 */
export const useHasHydrated = (): boolean => {
  const [hydrated, setHydrated] = useState<boolean>(
    () => useVoucherStore.persist.hasHydrated(),
  );

  useEffect(() => {
    const unsubFinish = useVoucherStore.persist.onFinishHydration(() =>
      setHydrated(true),
    );
    setHydrated(useVoucherStore.persist.hasHydrated());
    return () => {
      unsubFinish();
    };
  }, []);

  return hydrated;
};
