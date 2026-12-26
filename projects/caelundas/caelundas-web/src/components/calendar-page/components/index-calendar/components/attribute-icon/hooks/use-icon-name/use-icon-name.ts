import { iconNames } from "lucide-react/dynamic";

import type { UseIconNameResult } from "./use-icon-name.types";

// 🧩 Hook

/**
 * Finds the lucide icon of a name, when lucide has one.
 */
export function useIconName(name: string | undefined): UseIconNameResult {
  // 🪝 Hooks

  // 🏗 Setup
  const iconName = iconNames.find((candidate) => candidate === name);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { iconName };
}
