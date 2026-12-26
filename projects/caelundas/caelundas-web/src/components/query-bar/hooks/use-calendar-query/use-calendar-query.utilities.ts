import { Shapes, Smile } from "lucide-react";
import { createElement } from "react";

import { numberOperatorSchema } from "../../query-string.constants";

import { VIEWS } from "./hooks/use-calendar-catalog/calendar-views.constants";

import type {
  EventGrouping,
  FilterRule,
} from "../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../use-group-query/event-groups.types";
import type {
  ViewLink,
  ViewSearch,
} from "./hooks/use-calendar-catalog/use-calendar-catalog.types";
import type { UseCalendarQueryResult } from "./use-calendar-query.types";
import type { QueryFacetModel, QueryFilterRule } from "@codebase/presentation";

// 🌎 Public Functions

/** The first view filtering, grouping and sorting as the link does. */
export function findViewSlug({
  group,
  rules,
  sort,
  views,
}: Readonly<
  Pick<ViewSearch, "group" | "sort"> & {
    rules: readonly QueryFilterRule[];
    views: readonly ViewLink[];
  }
>): string | undefined {
  const key = JSON.stringify([rules, group ?? [], sort ?? []]);

  // A loop rather than a finding callback keeps the call stacks shallow.
  for (const { id, search } of views) {
    const viewed = [
      toQueryRules(search.filter ?? []),
      search.group ?? [],
      search.sort ?? [],
    ];

    if (JSON.stringify(viewed) === key) return id;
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

/**
 * The link's levels as the group strip's references: a value's key under its field.
 */
export function toGroupLists(
  levels: EventGrouping,
  fields: readonly EventGroupField[],
): string[][] {
  const references = new Map<string, string>();

  for (const field of fields) {
    for (const { id } of field.values) references.set(id, `${field.id}/${id}`);
  }

  // A loop rather than a nested mapping keeps the call stacks shallow.
  const lists: string[][] = [];

  for (const level of levels) {
    lists.push(level.map((key) => references.get(key) ?? key));
  }

  return lists;
}

/** The shared strip's rules as the link spells them. */
export function toLinkRules(rules: readonly QueryFilterRule[]): FilterRule[] {
  const written: FilterRule[] = [];

  for (const { field, negated, operator, values } of rules) {
    let spelled: FilterRule["operator"];

    if (operator === "IS") {
      spelled = negated === true ? "IS_NONE_OF" : "IS_ANY_OF";
    } else if (operator === "CONTAINS") {
      spelled = negated === true ? "NOT_CONTAINS" : "CONTAINS";
    } else {
      spelled = numberOperatorSchema.parse(operator);
    }

    written.push({ field, operator: spelled, values: [...values] });
  }

  return written;
}

/** The link's rules as the shared strip holds them: `negated` for "none of". */
export function toQueryRules(rules: readonly FilterRule[]): QueryFilterRule[] {
  const drawn: QueryFilterRule[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const { field, operator, values } of rules) {
    if (operator === "IS_ANY_OF" || operator === "IS_NONE_OF") {
      drawn.push({
        field,
        ...(operator === "IS_NONE_OF" ? { negated: true } : {}),
        operator: "IS",
        values,
      });
    } else if (operator === "CONTAINS" || operator === "NOT_CONTAINS") {
      drawn.push({
        field,
        ...(operator === "NOT_CONTAINS" ? { negated: true } : {}),
        operator: "CONTAINS",
        values,
      });
    } else {
      drawn.push({
        field,
        operator: numberOperatorSchema.parse(operator),
        values,
      });
    }
  }

  return drawn;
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
function toKnownLevels(
  group: EventGrouping,
  known: ReadonlySet<string>,
): EventGrouping | undefined {
  const levels: string[][] = [];

  for (const level of group) {
    const kept: string[] = [];

    for (const key of level) {
      if (known.has(key)) kept.push(key);
    }

    if (kept.length > 0) levels.push(kept);
  }

  return levels.length === 0 ? undefined : levels;
}

/** A view's rules naming only known attributes; none when nothing could meet them. */
function toKnownRules(
  rules: readonly FilterRule[],
  known: ReadonlySet<string>,
): FilterRule[] | undefined {
  const kept: FilterRule[] = [];

  for (const rule of rules) {
    const values: typeof rule.values = [];

    for (const value of rule.values) {
      if (known.has(value)) values.push(value);
    }

    if (known.has(rule.field) && values.length > 0) {
      kept.push({ ...rule, values });
    } else if (rule.operator !== "IS_NONE_OF") {
      return undefined;
    }
  }

  return kept;
}

/** A view's link naming only known attributes; none when it would show nothing. */
function toKnownSearch(
  { filter = [], group = [], sort = [] }: Readonly<ViewSearch>,
  known: ReadonlySet<string>,
): undefined | ViewSearch {
  const rules = toKnownRules(filter, known);

  if (rules === undefined) return undefined;

  const sorts = sort.filter(({ field }) => known.has(field));

  return {
    filter: rules,
    group: toKnownLevels(group, known),
    sort: sorts.length === 0 ? undefined : sorts,
  };
}
