import { Filter } from "lucide-react";

import {
  findRequired,
  keepRequired,
} from "../../../../../query-link/query-link.utilities";
import { toGroupRows } from "../../../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../../../query-strip/query-strip";
import { toListOptions } from "../../../../../query-strip/query-strip.utilities";
import {
  isNumberOperator,
  setSlice,
  toChanges,
  toFold,
} from "../../../../query-bar.utilities";

import { toNumberFacet } from "./components/number-panel/number-panel.utilities";
import { RangePanel } from "./components/range-panel/range-panel";
import {
  TextPanel,
  type TextPanelProperties,
} from "./components/text-panel/text-panel";
import { toTextFacet } from "./components/text-panel/text-panel.utilities";
import { KEPT_FACET } from "./filter-strip.constants";
import {
  toChangedRules,
  toDiscreteFacet,
  toOpener,
  toRangeFacet,
} from "./filter-strip.utilities";

import type { QueryFacetModel } from "../../../../../query-strip/query-strip.types";
import type {
  QueryBarPickStripProperties,
  QueryFilterRule,
  QueryRangeFilter,
} from "../../../../query-bar.types";
import type { FilterFacetContext } from "./filter-strip.types";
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
 * Renders the filter strip: a facet per options, range or text rule. Results match all of them, or any of those joined by "or".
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

  const { only, required } = findRequired(rules, catalog);

  // 💪 Handlers
  // Every change of the rules passes here, so no required filter is lost.
  const handleRules = (changed: readonly QueryFilterRule[]): void => {
    const next = keepRequired(changed, rules, required);

    if (next !== rules) {
      onChange(
        setSlice(
          value,
          "filtering",
          next.length === 0 ? undefined : { rules: next },
        ),
      );
    }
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
      ...opener,
      catalog,
      failedAttributes,
      index,
      // The only rule of a required filter stays, on its attribute.
      isKept: only.has(rule),
      onLoadOptions,
      onRules: (next: readonly QueryFilterRule[]): void => {
        handleRules(opener.toKept(index, next));
      },
      options: {
        ...toListOptions(rules, index, handleRules),
        isKept: only.has(rule),
      },
      renderPanel,
      renderTextPanel,
      rules,
    };

    let toFacet = opener.texts.has(rule) ? toTextFacet : toDiscreteFacet;

    if (isNumberOperator(rule.operator)) {
      toFacet =
        rule.operator === "BETWEEN" && !opener.worded.has(rule.field)
          ? toRangeFacet
          : toNumberFacet;
    }

    const facet = {
      ...toFacet(rule, context),
      ...(context.isKept ? KEPT_FACET : {}),
    };
    const isJoined =
      rule.either !== undefined &&
      rules.findIndex(({ either }) => either === rule.either) < index;

    facets.push(isJoined ? { ...facet, label: `or ${facet.label}` } : facet);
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
          limit: opener.toLimit(opener.toPicked),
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

// 🔏 Private Functions

/** A range rule's panel; a replaced rule starts from its own bounds. */
function renderPanel(
  { bounds, limits }: Parameters<FilterFacetContext["renderPanel"]>[0],
  toBlocked: (outside: boolean) => string | undefined,
  onApply: (next: QueryRangeFilter) => void,
): ReactElement {
  return (
    <RangePanel
      key={JSON.stringify(bounds)}
      bounds={bounds}
      limits={limits}
      onApply={onApply}
      toBlocked={toBlocked}
    />
  );
}

/** A text rule's panel; a replaced rule starts from its own value. */
function renderTextPanel(panel: TextPanelProperties): ReactElement {
  return (
    <TextPanel
      key={panel.value}
      {...panel}
    />
  );
}
