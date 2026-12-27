import {
  CATEGORY_PREFIX,
  NUMBER_OPERATORS,
} from "../../../../../../query-bar.constants";
import { KINDS, RANGE_PREFIX, TEXT_PREFIX } from "../../filter-strip.constants";
import type { QueryMenuNode } from "../../../../../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryAttribute,
  QueryAttributeRow,
  QueryCatalog,
  QueryFilterRule,
} from "../../../../../../query-bar.types";
import type { FilterFacetContext } from "../../filter-strip.types";
import { useMenuNodes } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { useTextFacet } from "../../components/text-panel/hooks/use-text-facet/use-text-facet";
import { useMoveMenu } from "../../components/move-menu/hooks/use-move-menu/use-move-menu";
import { useFilterRules } from "../use-filter-rules/use-filter-rules";
import type { UseMenuNodesResult } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.types";
import type { UseTextFacetResult } from "../../components/text-panel/hooks/use-text-facet/use-text-facet.types";
import type { UseMoveMenuResult } from "../../components/move-menu/hooks/use-move-menu/use-move-menu.types";
import type { UseFilterRulesResult } from "../use-filter-rules/use-filter-rules.types";
import { useCallback } from "react";
import type { UseFilterOpenerResult } from "./use-filter-opener.types";

// 🧩 Hook

/**
 * DOC:use-filter-opener
 */
export function useFilterOpener(): UseFilterOpenerResult {
  // 🪝 Hooks
  const { splitCallerValues, toNodes } = useMenuNodes();
  const { isTextRule } = useTextFacet();
  const { toKindBranch, toWithEither } = useMoveMenu();
  const { toChangedRules, toFilterLimit } = useFilterRules();

  // 🏗 Setup

  // 💪 Handlers
  const toOpener = useCallback(
    (
      catalog: QueryCatalog,
      rules: readonly QueryFilterRule[],
      rows: readonly QueryAttributeRow[],
    ): {
      items: QueryMenuNode[];
      picked: string[];
      targets: QueryMenuNode[];
      texts: ReadonlySet<QueryFilterRule>;
      toKept: (
        index: number,
        next: readonly QueryFilterRule[],
      ) => QueryFilterRule[];
      toLimit: FilterFacetContext["toLimit"];
      toPicked: (toggled: readonly string[]) => QueryFilterRule[];
      /** The attributes whose numbers are compared in words. */
      worded: ReadonlySet<string>;
    } =>
      toOpenerUsing(
        isTextRule,
        splitCallerValues,
        toChangedRules,
        toFilterLimit,
        toKindBranch,
        toNodes,
        toWithEither,
        catalog,
        rules,
        rows,
      ),
    [
      isTextRule,
      splitCallerValues,
      toChangedRules,
      toFilterLimit,
      toKindBranch,
      toNodes,
      toWithEither,
    ],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toOpener, toPickedValues };
}

// 🔏 Private Functions

/** The opener's menu, what it ticks, where rules move, and what is text. */
function toOpenerUsing(
  isTextRule: UseTextFacetResult["isTextRule"],
  splitCallerValues: UseMenuNodesResult["splitCallerValues"],
  toChangedRules: UseFilterRulesResult["toChangedRules"],
  toFilterLimit: UseFilterRulesResult["toFilterLimit"],
  toKindBranch: UseMoveMenuResult["toKindBranch"],
  toNodes: UseMenuNodesResult["toNodes"],
  toWithEither: UseMoveMenuResult["toWithEither"],
  catalog: QueryCatalog,
  rules: readonly QueryFilterRule[],
  rows: readonly QueryAttributeRow[],
): {
  items: QueryMenuNode[];
  picked: string[];
  targets: QueryMenuNode[];
  texts: ReadonlySet<QueryFilterRule>;
  toKept: (
    index: number,
    next: readonly QueryFilterRule[],
  ) => QueryFilterRule[];
  toLimit: FilterFacetContext["toLimit"];
  toPicked: (toggled: readonly string[]) => QueryFilterRule[];
  /** The attributes whose numbers are compared in words. */
  worded: ReadonlySet<string>;
} {
  const { attributes } = catalog;
  const { discrete, kinds, worded } = toKinds(attributes);
  const branches = toNodes(rows);
  const items = toBranches(branches, discrete, false);
  const targets = toBranches(branches, discrete, true);
  const texts = new Set<QueryFilterRule>();

  for (const rule of rules) {
    if (isTextRule(rule, attributes)) texts.add(rule);
  }

  // Those with no options of their own are listed under their kind.
  for (const { label, prefix } of KINDS) {
    const offered = kinds.get(prefix);

    if (offered !== undefined) {
      const branch = toKindBranch(label, prefix, toNodes(offered, prefix));

      items.push(branch);
      targets.push(branch);
    }
  }

  return {
    items,
    picked: toPickedValues(rules, texts),
    targets,
    texts,
    toKept: (index, next) => toWithEither(rules, index, next),
    toLimit: toFilterLimit(catalog.limits?.filterNodes),
    // The caller's rows make no rule.
    toPicked: (toggled) =>
      toChangedRules(rules, splitCallerValues(toggled).catalog, attributes),
    worded,
  };
}

/** What the opener ticks: ranges, texts, and each first "any" rule. */
function toPickedValues(
  rules: readonly QueryFilterRule[],
  texts: ReadonlySet<QueryFilterRule>,
): string[] {
  const picked: string[] = [];
  const ticked = new Set<string>();

  for (const rule of rules) {
    if (Object.hasOwn(NUMBER_OPERATORS, rule.operator)) {
      picked.push(`${RANGE_PREFIX}${rule.field}`);
    } else if (texts.has(rule)) {
      picked.push(`${TEXT_PREFIX}${rule.field}`);
    } else if (
      rule.operator === "IS" &&
      !rule.negated &&
      !ticked.has(rule.field)
    ) {
      ticked.add(rule.field);

      for (const slug of rule.values) {
        picked.push(`${rule.field}/${slug}`);
      }
    }
  }

  return picked;
}

/**
 * The attributes' branches that filter by options, or their move targets,
 * within their categories.
 */
function toBranches(
  branches: readonly QueryMenuNode[],
  discrete: ReadonlyMap<string, string | undefined>,
  isTarget: boolean,
): QueryMenuNode[] {
  const found: QueryMenuNode[] = [];

  for (const branch of branches) {
    const {
      children = [],
      disabled,
      icon,
      keywords,
      label,
      links,
      note,
      value,
    } = branch;

    if (value.startsWith(CATEGORY_PREFIX)) {
      const within = toBranches(children, discrete, isTarget);

      if (within.length > 0) found.push({ ...branch, children: within });

      continue;
    }

    if (!discrete.has(value)) continue;

    const prefix = discrete.get(value);
    const target = { disabled, icon, keywords, label, links, note, value };

    if (prefix === undefined) {
      found.push(isTarget ? target : branch);
      continue;
    }

    // An ellipsis would add its valueless rule in bulk, so it is solo.
    const kind = {
      label: prefix === RANGE_PREFIX ? "Range" : "Text",
      solo: true,
      value: `${prefix}${value}`,
    };

    found.push(
      isTarget
        ? {
            ...target,
            children: [{ label: "Values", value }, kind],
            value: `both:${value}`,
          }
        : { ...branch, children: [...children, kind] },
    );
  }

  return found;
}

/**
 * The attributes filtered by options, with their range or text, and the rest
 * by kind.
 */
function toKinds(attributes: readonly QueryAttribute[]): {
  discrete: ReadonlyMap<string, string | undefined>;
  kinds: ReadonlyMap<string, readonly QueryAttribute[]>;
  worded: ReadonlySet<string>;
} {
  const discrete = new Map<string, string | undefined>();
  const kinds = new Map<string, QueryAttribute[]>();
  const worded = new Set<string>();

  for (const attribute of attributes) {
    if (!attribute.strips.includes("filter")) continue;

    const { continuous } = attribute;

    if (continuous?.kind === "number" && continuous.operators) {
      worded.add(attribute.slug);
    }

    let prefix = continuous?.kind === "number" ? RANGE_PREFIX : undefined;

    const operators = continuous?.kind === "text" ? continuous.operators : [];

    // An IS beside options picks them, so alone it is no text to offer.
    for (const operator of operators) {
      if (operator !== "IS" || !attribute.discrete) prefix = TEXT_PREFIX;
    }

    if (attribute.discrete) {
      discrete.set(attribute.slug, prefix);
    } else if (prefix !== undefined) {
      kinds.set(prefix, [...(kinds.get(prefix) ?? []), attribute]);
    }
  }

  return { discrete, kinds, worded };
}
