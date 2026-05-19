/**
 * Crypto-backed id generator with a safe fallback for older runtimes.
 * Stock items and BOM rows use these as stable keys across re-renders.
 */
export const createId = (): string => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};
