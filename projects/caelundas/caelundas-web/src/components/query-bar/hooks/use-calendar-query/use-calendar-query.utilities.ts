import { numberOperatorSchema } from "../../query-string.constants";

import { VIEWS } from "./hooks/use-calendar-catalog/calendar-views.constants";

import type {
  EventGrouping,
  FilterRule,
} from "../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../use-group-query/event-groups.types";
import type { ViewSearch } from "./hooks/use-calendar-catalog/use-calendar-catalog.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🌎 Public Functions

/** The first view filtering, grouping and sorting as the link does. */
export function findViewSlug({
  group,
  rules,
  sort,
}: Readonly<
  Pick<ViewSearch, "group" | "sort"> & { rules: readonly QueryFilterRule[] }
>): string | undefined {
  const key = JSON.stringify([rules, group ?? [], sort ?? []]);

  // A loop rather than a finding callback keeps the call stacks shallow.
  for (const { id, search } of VIEWS) {
    const viewed = [
      toQueryRules(search.filter ?? []),
      search.group ?? [],
      search.sort ?? [],
    ];

    if (JSON.stringify(viewed) === key) return id;
  }

  return undefined;
}

/**
 * The link's levels as the group strip's references: a tag's key under the first root holding it.
 */
export function toGroupLists(
  levels: EventGrouping,
  fields: readonly EventGroupField[],
): string[][] {
  const references = new Map<string, string>();

  for (const field of fields) {
    for (const { id } of field.values) {
      if (!references.has(id)) references.set(id, `${field.id}/${id}`);
    }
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

// 🔏 Private Functions
