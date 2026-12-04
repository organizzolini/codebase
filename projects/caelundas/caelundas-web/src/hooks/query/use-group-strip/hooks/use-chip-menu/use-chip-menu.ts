import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { createElement, useMemo } from "react";

import { REVERSE_LABELS } from "../../../../../components/calendar-query/calendar-group-strip/components/chip-menu/chip-menu.constants";

import type { UseChipMenuResult } from "./use-chip-menu.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Offers a chip's menu its reverse item.
 */
export function useChipMenu(): UseChipMenuResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The icon and name of the Reverse item.
     */
    const toReverseItem = (
      key: "asc" | "desc" | "none" = "none",
    ): {
      icon: ReactNode;
      label: string;
    } => {
      const icons = { asc: ArrowUp, desc: ArrowDown, none: ArrowUpDown };

      return {
        icon: createElement(icons[key], { "aria-hidden": "true" }),
        label: REVERSE_LABELS[key],
      };
    };

    return { toReverseItem };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
