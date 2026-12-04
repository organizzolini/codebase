import { iconNames } from "lucide-react/dynamic";
import { useMemo } from "react";

import type { UseIconNameResult } from "./use-icon-name.types";
import type { IconName } from "lucide-react/dynamic";

// 🧩 Hook

/**
 * Tells whether a name is one of the tag icons.
 */
export function useIconName(): UseIconNameResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Whether lucide has an icon of this name.
     */
    const isIconName = (name: string): name is IconName => {
      return (iconNames as readonly string[]).includes(name);
    };

    return { isIconName };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
