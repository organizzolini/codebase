import { useContext, useId } from "react";

import { StripMenuContext } from "./use-strip-menu.constants";

import type { UseStripMenuResult } from "./use-strip-menu.types";

// 🧩 Hook

/**
 * Holds one menu's open state, so that opening it closes the strip's others.
 */
export function useStripMenu(): UseStripMenuResult {
  // 🪝 Hooks
  const id = useId();
  const { openId, setOpenId } = useContext(StripMenuContext);

  // 💪 Handlers
  const onOpenChange = (open: boolean): void => {
    setOpenId((current) => {
      if (open) {
        return id;
      }

      return current === id ? undefined : current;
    });
  };

  // 🎁 Result
  return { onOpenChange, open: openId === id };
}
