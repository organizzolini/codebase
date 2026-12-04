import { useMemo } from "react";

import { flattenFilterRules } from "@codebase/presentation";

import { DERIVED_FIELD_IDS } from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { toFoldedStrip } from "../../../components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.utilities";

import { useStripButtons } from "./hooks/use-strip-buttons/use-strip-buttons";

import type { StripFold } from "../../../components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.types";
import type { UseFilterStripResult } from "./use-filter-strip.types";
import type { FilterRule } from "@codebase/presentation";

// 🧩 Hook

/**
 * Derives the filter strip and renders its buttons.
 */
export function useFilterStrip(): UseFilterStripResult {
  // 🪝 Hooks

  const { renderFiltersButton, renderFoldButton } = useStripButtons();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Whether a rule's chip stays drawn when the strip folds.
     */
    const isRequiredFilterRule = (rule: Readonly<FilterRule>): boolean => {
      return rule.path[0] === DERIVED_FIELD_IDS.date;
    };
    /**
     * The names of the chips a fold hides.
     */
    const listFoldedFilterNames = (
      rules: readonly FilterRule[],
      fields: readonly { id: string; label: string }[],
    ): string[] => {
      const names: string[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const rule of rules) {
        if (!isRequiredFilterRule(rule)) {
          const id = rule.path[0] ?? "";

          names.push(fields.find((field) => field.id === id)?.label ?? id);
        }
      }

      return names;
    };
    /**
     * Whether chips follow the strip's head: every active one drawn.
     */
    const hasChipsAfterHead = (
      isFolded: boolean,
      activeCount: number,
      drawn: readonly FilterRule[],
    ): boolean => {
      if (drawn.length === 0) {
        return false;
      }

      return isFolded
        ? drawn.some((rule) => isRequiredFilterRule(rule))
        : activeCount > 0;
    };
    /**
     * The chips drawn, the names a fold hides, the fold in effect.
     */
    const deriveFilterStrip = (
      query: Parameters<typeof flattenFilterRules>[0],
      options: {
        activeCount: number;
        fields: readonly { id: string; label: string }[];
        fold: StripFold | undefined;
        isTablet: boolean;
      },
    ): {
      folded: StripFold | undefined;
      hasChipsAfter: boolean;
      names: string[];
    } => {
      const drawn = options.isTablet ? flattenFilterRules(query) : [];
      const names = listFoldedFilterNames(drawn, options.fields);
      const folded = toFoldedStrip(options.fold, names.length);
      const hasChipsAfter = hasChipsAfterHead(
        folded !== undefined,
        options.activeCount,
        drawn,
      );

      return { folded, hasChipsAfter, names };
    };
    /**
     * What the Filter list's Date item does: closes the list.
     */
    const createDateOpener = (
      openPicker: (() => void) | null,
      setOpen: (open: boolean) => void,
    ): (() => void) | undefined => {
      if (openPicker === null) {
        return undefined;
      }

      return () => {
        setOpen(false);
        openPicker();
      };
    };

    return {
      createDateOpener,
      deriveFilterStrip,
      hasChipsAfterHead,
      isRequiredFilterRule,
      listFoldedFilterNames,
      renderFiltersButton,
      renderFoldButton,
    };
  }, [renderFoldButton, renderFiltersButton]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
