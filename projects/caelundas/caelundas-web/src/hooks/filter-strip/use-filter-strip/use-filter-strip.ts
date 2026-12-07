import { Funnel } from "lucide-react";
import { createElement } from "react";

import { Button, flattenFilterRules } from "@codebase/presentation";

import { DERIVED_FIELD_IDS } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import {
  FILTERS_BUTTON_CLASS_NAME,
  JOINED_BUTTON_CLASS_NAME,
  TITLE,
} from "../../../components/querying/query-bar/components/filter-strip/filter-strip.constants";
import { useQueryStripBase } from "../../query-strip/use-query-strip-base/use-query-strip-base";
import { useEventFilterTree } from "../use-event-filter-tree/use-event-filter-tree";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  FilterStripDerivation,
  FilterStripOptions,
  UseFilterStripResult,
} from "./use-filter-strip.types";
import type { FilterRule } from "@codebase/presentation";
import type { ReactElement } from "react";

// 🧩 Hook

/**
 * Gives how the filter strip draws: its chips and fold, the Filters button, the Date item's opener, and which chips stay.
 */
export function useFilterStrip(): UseFilterStripResult {
  // 🪝 Hooks
  const { toFoldedStrip } = useQueryStripBase();
  const { countActiveEventFilterRules } = useEventFilterTree();

  // 🏗 Setup

  // 💪 Handlers
  const deriveFilterStrip = (
    query: EventFilterQuery,
    options: Readonly<FilterStripOptions>,
  ): FilterStripDerivation => {
    const activeCount = countActiveEventFilterRules(query);
    const drawn = options.isTablet ? flattenFilterRules(query) : [];
    const names = listFoldedFilterNames(drawn, options.fields);
    const folded = toFoldedStrip(options.fold, names.length);
    const hasChipsAfter = hasChipsAfterHead(
      folded !== undefined,
      activeCount,
      drawn,
    );

    return { activeCount, folded, hasChipsAfter, names };
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createDateOpener,
    deriveFilterStrip,
    isRequiredFilterRule,
    renderFiltersButton,
  };
}

// 🔏 Private Functions

/**
 * What the Filter list's Date item does: closes the list, then opens the picker; none without a picker.
 */
function createDateOpener(
  openPicker: (() => void) | null,
  setOpen: (open: boolean) => void,
): (() => void) | undefined {
  if (openPicker === null) {
    return undefined;
  }

  return () => {
    setOpen(false);
    openPicker();
  };
}

/**
 * Whether chips follow the strip's head: every active one drawn, or once folded only the required ones.
 */
function hasChipsAfterHead(
  isFolded: boolean,
  activeCount: number,
  drawn: readonly FilterRule[],
): boolean {
  if (drawn.length === 0) {
    return false;
  }

  return isFolded
    ? drawn.some((rule) => isRequiredFilterRule(rule))
    : activeCount > 0;
}

/**
 * Whether a rule's chip stays drawn when the strip folds: the date range, which every view reads.
 */
function isRequiredFilterRule(rule: Readonly<FilterRule>): boolean {
  return rule.path[0] === DERIVED_FIELD_IDS.date;
}

/**
 * The names of the chips a fold hides: each rule's field, those that stay drawn left out.
 */
function listFoldedFilterNames(
  rules: readonly FilterRule[],
  fields: readonly { id: string; label: string }[],
): string[] {
  const names: string[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const rule of rules) {
    if (!isRequiredFilterRule(rule)) {
      const id = rule.path[0] ?? "";

      names.push(fields.find((field) => field.id === id)?.label ?? id);
    }
  }

  return names;
}

/**
 * The Filters button, squared on its right when chips join it; an element, not a component, so the surface's trigger can clone it.
 */
function renderFiltersButton(
  activeCount: number,
  joined: boolean,
): ReactElement {
  return createElement(
    Button,
    {
      "aria-label":
        activeCount === 0 ? TITLE : `${TITLE}, ${String(activeCount)} active`,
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
}
