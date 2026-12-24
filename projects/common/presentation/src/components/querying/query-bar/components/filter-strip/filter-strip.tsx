import { Filter } from "lucide-react";

import { toGroupRows } from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import { toListOptions } from "../../../query-strip/query-strip.utilities";
import { NUMBER_OPERATORS } from "../../query-bar.constants";
import { setSlice, toChanges, toFold } from "../../query-bar.utilities";

import { toNumberFacet } from "./components/number-panel/number-panel.utilities";
import { RangePanel } from "./components/range-panel/range-panel";
import {
  TextPanel,
  type TextPanelProperties,
} from "./components/text-panel/text-panel";
import { toTextFacet } from "./components/text-panel/text-panel.utilities";
import {
  toChangedRules,
  toDiscreteFacet,
  toOpener,
  toRangeFacet,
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

/** The strip's properties, and what loads an attribute's options. */
export interface FilterStripProperties extends QueryBarPickStripProperties {
  /**
   * Attributes whose options failed to load.
   */
  failedAttributes?: readonly string[] | undefined;
  /**
   * Called with an attribute's slug as a menu opens needing its options.
   */
  onLoadOptions?: ((attribute: string) => void) | undefined;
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
    failedAttributes = [],
    icon = Filter,
    items = [],
    onChange,
    onLoadOptions,
    onPick,
    picked = [],
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const rules = value.filtering?.rules ?? [];
  const opener = toOpener(
    catalog,
    rules,
    toGroupRows(catalog.attributes, false, failedAttributes),
  );
  const { targets, texts, toLimit, toPicked, worded } = opener;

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
    const { added, removed } = toChanges(opener.picked, next);
    const toggled = [...added, ...removed];

    if (toggled.length > 0) {
      handleRules(toChangedRules(rules, toggled, catalog.attributes));
    }
  };
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, rule] of rules.entries()) {
    const context = {
      catalog,
      failedAttributes,
      index,
      onLoadOptions,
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
    };

    if (Object.hasOwn(NUMBER_OPERATORS, rule.operator)) {
      const isRange = rule.operator === "BETWEEN" && !worded.has(rule.field);
      const toFacet = isRange ? toRangeFacet : toNumberFacet;
      facets.push(toFacet(rule, context));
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
      added={properties.facets}
      caller={{ items, onPick, picked }}
      className={className}
      fold={toFold(properties, "filter")}
      menus={properties.menus}
      model={{
        facets,
        icon,
        menu: {
          items: opener.items,
          limit: toLimit(toPicked),
          multiple: true,
          onExpand: onLoadOptions,
          onValueChange: handlePick,
          value: opener.picked,
          verb: "Filter",
        },
        title: "Filter",
      }}
    />
  );
}
