import { useContext, useId, useState } from "react";

import { StripMenuContext } from "./use-strip-menu.constants";

import type { UseStripMenuResult } from "./use-strip-menu.types";

// 🧩 Hook

/**
 * Holds one menu's open state, so that opening it closes the strip's others; alone, its own.
 */
export function useStripMenu(): UseStripMenuResult {
  // 🪝 Hooks
  const id = useId();
  const shared = useContext(StripMenuContext);
  const [ownId, setOwnId] = useState<string>();

  // 🏗 Setup
  const openId = shared === undefined ? ownId : shared.openId;
  const setOpenId = shared?.setOpenId ?? setOwnId;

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
