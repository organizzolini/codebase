import { Filter } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import {
  setSlice,
  toFold,
  toGroupNodes,
  toListOptions,
  toToggled,
} from "../../query-bar.utilities";

import { RangePanel } from "./components/range-panel/range-panel";
import {
  TextPanel,
  type TextPanelProperties,
} from "./components/text-panel/text-panel";
import { toTextFacet } from "./components/text-panel/text-panel.utilities";
import {
  toDiscreteFacet,
  toMoveMenu,
  toOpener,
  toPickedRules,
  toRangeFacet,
} from "./filter-strip.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type {
  QueryBarStripProperties,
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
 * Renders the filter strip: a facet per options, range or text rule, all of which the results must match.
 */
export function FilterStrip(
  properties: Readonly<FilterStripProperties>,
): ReactNode {
  const {
    catalog,
    className,
    failedGroups = [],
    icon = Filter,
    onChange,
    onLoadFilters,
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const rules = value.filtering?.rules ?? [];
  const { items, picked, targets, texts, toLimit, toPicked } = toOpener(
    catalog,
    rules,
    toGroupNodes(catalog.attributes, false, failedGroups),
  );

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
      handleRules(toPickedRules(rules, toggled, catalog.attributes));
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
        blocked: string | undefined,
        onApply: (next: { end?: number; start?: number }) => void,
      ): ReactElement => (
        // Typed bounds are of one rule; a replaced one starts from its own.
        <RangePanel
          key={JSON.stringify(bounds)}
          blocked={blocked}
          bounds={bounds}
          onApply={onApply}
        />
      ),
      renderTextPanel: (panel: TextPanelProperties): ReactElement => (
        <TextPanel
          key={panel.value}
          {...panel}
        />
      ),
      rules,
      targets,
      texts,
      toLimit,
      toMenu: toMoveMenu,
    };

    if (rule.operator === "BETWEEN") {
      facets.push(toRangeFacet(rule, context));
    } else if (texts.has(rule)) {
      facets.push(toTextFacet(rule, context));
    } else {
      facets.push(toDiscreteFacet(rule, context));
    }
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
        icon,
        menu: {
          items,
          limit: toLimit(toPicked),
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
