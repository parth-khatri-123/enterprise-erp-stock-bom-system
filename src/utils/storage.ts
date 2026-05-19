import { PERSISTED_STORE_KEY } from "@/utils/constants";

/**
 * SSR-safe localStorage wrapper for Zustand's `persist` middleware.
 * `createJSONStorage` already guards reads, but this wrapper makes
 * server-side calls explicit no-ops so the store hydrates cleanly.
 */
export const safeLocalStorage = {
  getItem: (key: string): string | null => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* quota / private-mode — ignore */
    }
  },
  removeItem: (key: string): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

export const STORE_STORAGE_KEY = PERSISTED_STORE_KEY;
