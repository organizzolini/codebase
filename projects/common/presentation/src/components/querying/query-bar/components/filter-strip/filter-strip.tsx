import { Filter } from "lucide-react";

import {
  toCallerMenu,
  toGroupNodes,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import { setSlice, toFold, toListOptions } from "../../query-bar.utilities";

import { toFieldFacet } from "./components/number-panel/number-panel.utilities";
import { RangePanel } from "./components/range-panel/range-panel";
import {
  toChangedRules,
  toGroupFacet,
  toOpener,
} from "./filter-strip.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type {
  QueryBarPickStripProperties,
  QueryFilterRule,
  QueryRangeFilter,
  QueryRangeLimits,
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
 * Renders the filter strip: a facet per group's filters or field's range or comparison, all of which the results must match.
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
  const opener = toOpener(catalog, rules);
  const { ranges, targets, toLimit, toPicked } = opener;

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
  const handleToggled = (_next: string[], toggled: string[]): void => {
    handleRules(toChangedRules(rules, toggled, catalog.fields));
  };
  const menu = toCallerMenu(
    {
      items: [...toGroupNodes(catalog.groups, false, failedGroups), ranges],
      onChange: handleToggled,
      value: opener.picked,
    },
    { items, onPick, picked },
  );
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
        {
          bounds,
          limits,
        }: {
          bounds: QueryRangeFilter;
          limits: QueryRangeLimits | undefined;
        },
        toBlocked: (outside: boolean) => string | undefined,
        onApply: (next: QueryRangeFilter) => void,
      ): ReactElement => (
        // Typed bounds are of one rule; a replaced one starts from its own.
        <RangePanel
          key={JSON.stringify(bounds)}
          bounds={bounds}
          limits={limits}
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
        ? toFieldFacet(rule, context)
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
      menus={properties.menus}
      model={{
        facets,
        icon,
        menu: {
          ...menu,
          limit: toLimit(toPicked),
          multiple: true,
          onExpand: onLoadFilters,
          verb: "Filter",
        },
        title: "Filter",
      }}
    />
  );
}
