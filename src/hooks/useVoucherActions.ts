"use client";

import { useMemo } from "react";
import { getVoucherActions } from "@/store/actions";

/**
 * Stable action bag. Calling components don't subscribe to state and
 * never re-render due to action access alone.
 */
export const useVoucherActions = () => useMemo(() => getVoucherActions(), []);
