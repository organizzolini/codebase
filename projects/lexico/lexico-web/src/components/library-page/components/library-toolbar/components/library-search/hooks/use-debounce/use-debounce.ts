import { useMemo } from "react";

import type { UseDebounceResult } from "./use-debounce.types";

// 🧩 Hook

/**
 * Wraps a function so it runs once calls stop.
 */
export function useDebounce(): UseDebounceResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Wraps a function so it runs once calls stop, with a cancel. */
    const debounce = <TArgument>(
      action: (argument: TArgument) => void,
      delayMilliseconds: number,
    ): { cancel: () => void } & ((argument: TArgument) => void) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const debounced = (argument: TArgument): void => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          action(argument);
        }, delayMilliseconds);
      };
      debounced.cancel = (): void => {
        clearTimeout(timer);
      };
      return debounced;
    };

    return { debounce };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
