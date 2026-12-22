import { Filter } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import {
  setSlice,
  toFold,
  toGroupNodes,
  toListOptions,
  toNodes,
  toToggled,
} from "../../query-bar.utilities";

import { RangePanel } from "./components/range-panel/range-panel";
import { RANGE_PREFIX } from "./filter-strip.constants";
import {
  toGroupFacet,
  toPickedRules,
  toPickedValues,
  toRangeFacet,
} from "./filter-strip.utilities";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type {
  QueryBarStripProperties,
  QueryCatalogOption,
  QueryFilterRule,
} from "../../query-bar.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** The strip's properties, and what loads a group's filters. */
export interface FilterStripProperties extends QueryBarStripProperties {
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
    onChange,
    onLoadFilters,
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const rules = value.filtering?.rules ?? [];
  const numeric: QueryCatalogOption[] = [];

  for (const field of catalog.fields) {
    if (field.numeric) {
      numeric.push(field);
    }
  }

  const ranges: QueryMenuNode = {
    children: toNodes(numeric, RANGE_PREFIX),
    label: "Range",
    value: RANGE_PREFIX,
  };
  const targets = [...toNodes(catalog.groups), ranges];
  const picked = toPickedValues(rules);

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
  const handlePick = (next: readonly string[]): void => {
    const toggled = toToggled(picked, next);

    if (toggled !== undefined) {
      handleRules(toPickedRules(rules, toggled));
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
        bounds: { end?: number; start?: number },
        onApply: (next: { end?: number; start?: number }) => void,
      ): ReactElement => (
        <RangePanel
          bounds={bounds}
          onApply={onApply}
        />
      ),
      rules,
      targets,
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
      className={className}
      fold={toFold(properties, "filter")}
      model={{
        facets,
        icon: Filter,
        menu: {
          items: [...toGroupNodes(catalog.groups, false, failedGroups), ranges],
          multiple: true,
          onExpand: onLoadFilters,
          onValueChange: handlePick,
          value: picked,
        },
        title: "Filter",
      }}
    />
  );
}
