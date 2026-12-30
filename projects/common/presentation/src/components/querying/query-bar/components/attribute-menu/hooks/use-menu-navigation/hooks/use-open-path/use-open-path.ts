import { useState } from "react";

import type {
  UseOpenPathOptions,
  UseOpenPathResult,
} from "./use-open-path.types";

// 🧩 Hook

/**
 * Keeps what a menu has open, and finds its place again when the attributes it was opened over are replaced.
 */
export function useOpenPath(
  options: Readonly<UseOpenPathOptions>,
): UseOpenPathResult {
  const { index, opensOn, toPath } = options;

  // 🪝 Hooks
  const [open, setOpen] = useState<readonly string[]>([]);

  // 🏗 Setup
  // Found here, and so for the first drawing too, before anything shows.
  const [root = "", attribute] = open;

  if (!index.attributes.has(root)) {
    const found = toPath(attribute ?? opensOn);

    // Nothing to open leaves an empty path as it is.
    if (found.length + open.length > 0) setOpen(found);
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { open, setOpen };
}

// 🔏 Private Functions
