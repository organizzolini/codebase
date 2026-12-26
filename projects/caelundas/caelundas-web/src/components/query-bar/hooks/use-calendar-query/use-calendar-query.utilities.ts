import { Shapes, Smile } from "lucide-react";
import { createElement } from "react";

import { VIEWS } from "./hooks/use-calendar-catalog/calendar-views.constants";

import type { LevelsGrouping } from "../../../calendar-frame/events-api.types";
import type {
  ViewLink,
  ViewSearch,
} from "./hooks/use-calendar-catalog/use-calendar-catalog.types";
import type { UseCalendarQueryResult } from "./use-calendar-query.types";
import type { QueryFacetModel, QueryFilterRule } from "@codebase/presentation";

// 🌎 Public Functions

/** The first view filtering, grouping and sorting as the link does. */
export function findViewSlug({
  filtering,
  grouping,
  sorting,
  views,
}: Readonly<ViewSearch & { views: readonly ViewLink[] }>): string | undefined {
  const key = toViewKey({ filtering, grouping, sorting });

  // A loop rather than a finding callback keeps the call stacks shallow.
  for (const { id, search } of views) {
    if (toViewKey(search) === key) return id;
  }

  return undefined;
}

/** The key of every attribute there is: each field and each of its values. */
export function listAttributeKeys(
  facets: readonly Readonly<{
    id: string;
    isDerived: boolean;
    values: readonly Readonly<{ id: string }>[];
  }>[],
): ReadonlySet<string> {
  const keys = new Set<string>();

  for (const { id, isDerived, values } of facets) {
    if (isDerived) continue;

    keys.add(id);

    for (const value of values) keys.add(value.id);
  }

  return keys;
}

/**
 * Each view naming only attributes the database has, as the API refuses others; one matching nothing is left out.
 */
export function listKnownViews(known: ReadonlySet<string>): ViewLink[] {
  const views: ViewLink[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const view of VIEWS) {
    const search = toKnownSearch(view.search, known);

    if (search !== undefined) views.push({ ...view, search });
  }

  return views;
}

/** The Display strip's one facet: which symbols are drawn, a press switching them. */
export function toSymbolsFacet({
  onChange,
  value,
}: Readonly<
  Pick<UseCalendarQueryResult, "onChange" | "value">
>): QueryFacetModel {
  const isEmojis = value.display.includes("emojis");

  return {
    icon: createElement(isEmojis ? Smile : Shapes, { "aria-hidden": "true" }),
    key: "symbols",
    label: isEmojis ? "Emojis" : "Glyphs",
    onPress: () => {
      onChange({
        ...value,
        display: isEmojis
          ? value.display.filter((slug) => slug !== "emojis")
          : [...value.display, "emojis"],
      });
    },
    title: isEmojis ? "Emojis, switch to glyphs" : "Glyphs, switch to emojis",
  };
}

// 🔏 Private Functions

/** A grouping's levels naming only known attributes; none when none is left. */
function toKnownGrouping(
  grouping: LevelsGrouping | undefined,
  known: ReadonlySet<string>,
): LevelsGrouping | undefined {
  const levels: string[] = [];

  // A loop rather than a filter callback keeps the call stacks shallow.
  for (const level of grouping?.levels ?? []) {
    if (known.has(level)) levels.push(level);
  }

  return levels.length === 0 ? undefined : { levels };
}

/** A view's rules naming only known attributes; none when nothing could meet them. */
function toKnownRules(
  rules: readonly QueryFilterRule[],
  known: ReadonlySet<string>,
): QueryFilterRule[] | undefined {
  const kept: QueryFilterRule[] = [];

  for (const rule of rules) {
    const values: string[] = [];

    for (const value of rule.values) {
      if (known.has(value)) values.push(value);
    }

    if (known.has(rule.field) && values.length > 0) {
      kept.push({ ...rule, values });
    } else if (rule.negated !== true) {
      return undefined;
    }
  }

  return kept;
}

/** A view's link naming only known attributes; none when it would show nothing. */
function toKnownSearch(
  { filtering, grouping, sorting }: Readonly<ViewSearch>,
  known: ReadonlySet<string>,
): undefined | ViewSearch {
  const rules = toKnownRules(filtering?.rules ?? [], known);

  if (rules === undefined) return undefined;

  const sorts = sorting?.levels.filter(({ field }) => known.has(field)) ?? [];

  return {
    filtering: { rules },
    grouping: toKnownGrouping(grouping, known),
    sorting: sorts.length === 0 ? undefined : { levels: sorts },
  };
}

/** Each rule's parts in one order, `negated: false` reading as none. */
function toRuleKeys(rules: readonly QueryFilterRule[] = []): unknown[] {
  const keys: unknown[] = [];

  for (const { either, field, negated, operator, values } of rules) {
    keys.push([either, field, negated === true, operator, values]);
  }

  return keys;
}

/** What a view is matched by, however its parts are spelled: absent reads as empty. */
function toViewKey({
  filtering,
  grouping,
  sorting,
}: Readonly<ViewSearch>): string {
  return JSON.stringify([
    toRuleKeys(filtering?.rules),
    grouping?.levels ?? [],
    grouping?.filters ?? [],
    sorting?.levels.map(({ field, order }) => [field, order]) ?? [],
  ]);
}
