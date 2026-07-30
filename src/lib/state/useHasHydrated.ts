import { useEffect, useState } from "react";
import { useProfileStore } from "./profileStore";

/**
 * Zustand's sessionStorage rehydration is asynchronous. On a full page load
 * (direct navigation or refresh), the store briefly renders with default/null
 * values before rehydration completes — without this guard, pages that redirect
 * on an "incomplete profile" would bounce the user back to /wizard even though
 * their session data is about to load.
 */
export function useHasHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() => useProfileStore.persist.hasHydrated());

  useEffect(() => {
    if (useProfileStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    const unsub = useProfileStore.persist.onFinishHydration(() => setHydrated(true));
    return unsub;
  }, []);

  return hydrated;
}
