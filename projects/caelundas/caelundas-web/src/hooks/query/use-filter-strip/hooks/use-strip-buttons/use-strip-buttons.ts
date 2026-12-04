import { Funnel } from "lucide-react";
import { createElement, useMemo } from "react";

import { Button } from "@codebase/presentation";

import {
  FILTERS_BUTTON_CLASS_NAME,
  FOLD_BUTTON_CLASS_NAME,
  JOINED_BUTTON_CLASS_NAME,
  TITLE,
} from "../../../../../components/calendar-query/calendar-filters/calendar-filters.constants";
import { StripFoldButton } from "../../../../../components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button";

import type { StripFold } from "../../../../../components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.types";
import type { UseStripButtonsResult } from "./use-strip-buttons.types";
import type { ReactElement } from "react";

// 🧩 Hook

/**
 * Renders the fold and filters buttons of the strip.
 */
export function useStripButtons(): UseStripButtonsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The folded strip's count button, joined to the date facet.
     */
    const renderFoldButton = (
      folded: StripFold | undefined,
      names: readonly string[],
      hasChipsAfter: boolean,
    ): null | ReactElement => {
      return folded === undefined
        ? null
        : createElement(StripFoldButton, {
            className: hasChipsAfter
              ? `${FOLD_BUTTON_CLASS_NAME} rounded-r-none!`
              : FOLD_BUTTON_CLASS_NAME,
            names,
            onUnfold: folded.onUnfold,
            title: TITLE,
          });
    };
    /**
     * The Filters button, squared on its right when chips join it.
     */
    const renderFiltersButton = (
      activeCount: number,
      joined: boolean,
    ): ReactElement => {
      return createElement(
        Button,
        {
          "aria-label":
            activeCount === 0
              ? TITLE
              : `${TITLE}, ${String(activeCount)} active`,
          // The surface's root sits between the trigger and the button group,
          // so the group's joining styles are applied to the trigger here, under
          // the same variant as the button's own rounding inside a group, which
          // would otherwise win.
          className: joined
            ? `${FILTERS_BUTTON_CLASS_NAME} ${JOINED_BUTTON_CLASS_NAME}`
            : FILTERS_BUTTON_CLASS_NAME,
          size: "sm",
          variant: "outline",
        },
        createElement(Funnel, { "aria-hidden": "true" }),
        TITLE,
      );
    };

    return { renderFiltersButton, renderFoldButton };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
