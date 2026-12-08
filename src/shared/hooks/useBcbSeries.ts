import { useEffect, useState } from "react";
import { fetchIpcaMonthly, fetchLatestSelicMeta } from "../api/bcb";
import type { SgsPoint } from "../api/bcb";

export type AsyncStatus = "loading" | "success" | "error";

interface AsyncState<T> {
  status: AsyncStatus;
  data: T | null;
  error: string | null;
}

/**
 * Runs `load` once on mount. The state starts as "loading" (rather than being set
 * to loading inside the effect), and is only updated from the promise callbacks.
 */
function useFetchOnce<T>(load: () => Promise<T>): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({
    status: "loading",
    data: null,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    load()
      .then((data) => {
        if (cancelled) return;
        setState({ status: "success", data, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({
          status: "error",
          data: null,
          error: err instanceof Error ? err.message : String(err),
        });
      });
    return () => {
      cancelled = true;
    };
  }, [load]);

  return state;
}

export function useIpcaMonthly(): AsyncState<SgsPoint[]> {
  return useFetchOnce(fetchIpcaMonthly);
}

export function useLatestSelic(): AsyncState<number | null> {
  return useFetchOnce(fetchLatestSelicMeta);
}
