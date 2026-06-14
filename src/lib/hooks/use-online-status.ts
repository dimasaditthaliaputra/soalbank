"use client";

import { useState, useEffect } from "react";
import { isBrowser } from "@/lib/utils/helpers";

/**
 * Hook to track browser online/offline status
 */
export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(() => (isBrowser() ? navigator.onLine : true));

  useEffect(() => {
    if (!isBrowser()) return;

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}
