import { Filter } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import {
  setSlice,
  toChanges,
  toFold,
  toGroupNodes,
  toListOptions,
} from "../../query-bar.utilities";

import { RangePanel } from "./components/range-panel/range-panel";
import {
  toChangedRules,
  toFilterLimit,
  toGroupFacet,
  toOpener,
  toRangeFacet,
} from "./filter-strip.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type {
  QueryBarPickStripProperties,
  QueryFilterRule,
  QueryRangeSelection,
} from "../../query-bar.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** The strip's properties, and what loads a group's filters. */
export interface FilterStripProperties extends QueryBarPickStripProperties {
  /**
   * Groups whose filters failed to load.
   */
  failedGroups?: readonly string[] | undefined;
  /**
   * Called with a group's slug as a menu opens needing its filters.
   */
  onLoadFilters?: ((group: string) => void) | undefined;
}

// 🧩 Component

/**
 * Renders the filter strip: a facet per group's filters or field's range, all of which the results must match.
 */
export function FilterStrip(
  properties: Readonly<FilterStripProperties>,
): ReactNode {
  const {
    catalog,
    className,
    failedGroups = [],
    icon = Filter,
    items = [],
    onChange,
    onLoadFilters,
    onPick,
    picked = [],
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const rules = value.filtering?.rules ?? [];
  const opener = toOpener(catalog, rules, items);
  const { ranges, targets, toPicked } = opener;
  const ticked = [...opener.picked, ...picked];
  const toLimit = toFilterLimit(catalog.limits?.filterNodes);

  // 💪 Handlers
  const handleRules = (next: readonly QueryFilterRule[]): void => {
    onChange(
      setSlice(
        value,
        "filtering",
        next.length === 0 ? undefined : { rules: next },
      ),
    );
  };
  const handleMenuChange = (next: readonly string[]): void => {
    const { added, removed } = toChanges(ticked, next);
    const toggled = [...added, ...removed];
    const rows = toggled.filter((entry) => opener.own.has(entry));
    const rest = toggled.filter((entry) => !opener.own.has(entry));

    if (rows.length > 0) {
      onPick?.(rows);
    }

    if (rest.length > 0) {
      handleRules(toChangedRules(rules, rest));
    }
  };
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, rule] of rules.entries()) {
    const context = {
      catalog,
      failedGroups,
      index,
      onLoadFilters,
      onRules: handleRules,
      options: toListOptions(rules, index, handleRules),
      renderPanel: (
        bounds: QueryRangeSelection,
        toBlocked: (outside: boolean) => string | undefined,
        onApply: (next: QueryRangeSelection) => void,
      ): ReactElement => (
        // Typed bounds are of one rule; a replaced one starts from its own.
        <RangePanel
          key={JSON.stringify(bounds)}
          bounds={bounds}
          onApply={onApply}
          toBlocked={toBlocked}
        />
      ),
      rules,
      targets,
      toLimit,
    };

    facets.push(
      "field" in rule
        ? toRangeFacet(rule, context)
        : toGroupFacet(rule, context),
    );
  }

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStrip
      added={properties.facets}
      className={className}
      fold={toFold(properties, "filter")}
      model={{
        facets,
        icon,
        menu: {
          items: [
            ...toGroupNodes(catalog.groups, false, failedGroups),
            ranges,
            ...items,
          ],
          limit: toLimit(toPicked),
          multiple: true,
          onExpand: onLoadFilters,
          onValueChange: handleMenuChange,
          value: ticked,
          verb: "Filter",
        },
        title: "Filter",
      }}
    />
  );
}
