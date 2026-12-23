import { Filter } from "lucide-react";

import {
  toCallerMenu,
  toGroupNodes,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import { setSlice, toFold, toListOptions } from "../../query-bar.utilities";

import { RangePanel } from "./components/range-panel/range-panel";
import {
  TextPanel,
  type TextPanelProperties,
} from "./components/text-panel/text-panel";
import { toTextFacet } from "./components/text-panel/text-panel.utilities";
import {
  toDiscreteFacet,
  toOpener,
  toRangeFacet,
} from "./filter-strip.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type {
  QueryBarPickStripProperties,
  QueryFilterRule,
  QueryRangeFilter,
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
    toGroupNodes(catalog.attributes, false, failedAttributes),
  );
  const { targets, texts, toLimit, toPicked } = opener;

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
    handleRules(toPicked(toggled));
  };
  const menu = toCallerMenu(
    {
      items: opener.items,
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
      failedAttributes,
      index,
      onLoadOptions,
      onRules: handleRules,
      options: toListOptions(rules, index, handleRules),
      renderPanel: (
        bounds: QueryRangeFilter,
        toBlocked: (outside: boolean) => string | undefined,
        onApply: (next: QueryRangeFilter) => void,
      ): ReactElement => (
        // Typed bounds are of one rule; a replaced one starts from its own.
        <RangePanel
          key={JSON.stringify(bounds)}
          bounds={bounds}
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

    if (rule.operator === "BETWEEN") {
      facets.push(toRangeFacet(rule, context));
    } else {
      const toValueFacet = texts.has(rule) ? toTextFacet : toDiscreteFacet;

      facets.push(toValueFacet(rule, context));
    }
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
          ...menu,
          limit: toLimit(toPicked),
          multiple: true,
          onExpand: onLoadOptions,
          verb: "Filter",
        },
        title: "Filter",
      }}
    />
  );
}
