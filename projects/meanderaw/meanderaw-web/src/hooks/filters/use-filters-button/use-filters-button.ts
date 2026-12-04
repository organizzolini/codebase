import { ListFilter } from "lucide-react";
import { createElement, useMemo } from "react";

import { Badge, Button } from "@codebase/presentation";

import {
  FILTERS_BUTTON_CLASS_NAME,
  FILTERS_TITLE,
} from "../../../components/gallery/gallery-filters/gallery-filters.constants";

import type { UseFiltersButtonResult } from "./use-filters-button.types";
import type { ReactElement } from "react";

// 🧩 Hook

/**
 * Renders the Filters button with its active count.
 */
export function useFiltersButton(): UseFiltersButtonResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The Filter button, badged with the count of finished rules; an element, not a component, so the surface's trigger can clone it.
     */
    const renderFiltersButton = (activeCount: number): ReactElement => {
      return createElement(
        Button,
        {
          "aria-label":
            activeCount === 0
              ? FILTERS_TITLE
              : `${FILTERS_TITLE}, ${String(activeCount)} active`,
          // The surface sits between the trigger and the button group, so the
          // group's joining styles are applied to the trigger here.
          className: FILTERS_BUTTON_CLASS_NAME,
          size: "sm",
          variant: "outline",
        },
        createElement(ListFilter, { "aria-hidden": "true" }),
        FILTERS_TITLE,
        activeCount === 0
          ? null
          : createElement(
              Badge,
              {
                "aria-hidden": "true",
                className: "tabular-nums",
                variant: "secondary",
              },
              activeCount,
            ),
      );
    };

    return { renderFiltersButton };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
