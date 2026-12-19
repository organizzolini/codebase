import { print } from "graphql";
import { z } from "zod";

import { TagsDocument } from "../../../../graphql/generated/operations";
import {
  BASE_COLUMNS,
  DEFAULT_COLUMN_IDS,
} from "../../../layouts/components/layout-database-table/layout-database-table.constants";
import {
  DERIVED_FIELD_IDS,
  FILTER_OPERATORS,
  RANGE_OPERATORS,
} from "../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";

import {
  DEFAULT_CAELUNDAS_API_URL,
  responseSchema,
} from "./events-api.constants";
import {
  readCalendarEvents,
  toCalendarEventsInput,
} from "./hooks/use-open-group-loader/calendar-events-api.utilities";

import type {
  FacetFieldsFragment,
  TagsQuery,
} from "../../../../graphql/generated/operations";
import type {
  EventFilterNode,
  EventFilterRule,
  EventFilterValue,
} from "../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type {
  EventFilterGroupInput,
  EventFilterRuleInput,
  EventGroupingInput,
  EventGroupLevelInput,
  EventPageRead,
  EventsDataset,
  EventSelectionInput,
  EventsReadQuery,
  PageQuery,
} from "./events-api.types";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

/**
 * Reads the span and zone of the whole dataset through `calendarEvents`, or nothing when it is empty.
 */
export async function describeDataset(): Promise<EventsDataset | null> {
  const [answer] = await readCalendarEvents([
    {
      pagination: { limit: 1, page: 1 },
      selection: [
        { metric: "events" },
        { metric: "first-start" },
        { metric: "last-start" },
      ],
    },
  ]);
  const values = new Map(
    answer?.values.map((item) => [item.metric, item.value]),
  );
  const count = values.get("events");
  const firstStart = values.get("first-start");
  const lastStart = values.get("last-start");

  return answer &&
    typeof count === "number" &&
    count > 0 &&
    typeof firstStart === "number" &&
    typeof lastStart === "number"
    ? {
        count,
        end: new Date(lastStart),
        start: new Date(firstStart),
        timezone: answer.timezone,
      }
    : null;
}

/**
 * Reads one page of events through `calendarEvents`, once per query.
 */
export async function findEventPage(
  query: EventsReadQuery & { page: PageQuery },
): Promise<EventPageRead> {
  const [answer] = await readCalendarEvents([
    toCalendarEventsInput({ ...query, grouping: undefined }),
  ]);

  if (!answer?.eventPage) {
    throw new Error("Missing eventPage in calendarEvents response.");
  }

  return answer.eventPage;
}

/**
 * Reads tag roots and their tags through `tags`, counting events in `days` or across all events.
 */
export async function findFacets(
  days?: readonly [string, string],
): Promise<FacetFieldsFragment[]> {
  const { tags }: TagsQuery = await queryApi(
    TagsDocument,
    days === undefined
      ? {}
      : {
          filtering: [
            {
              field: DERIVED_FIELD_IDS.date,
              operator: "BETWEEN",
              values: [...days],
            },
          ],
        },
  );

  return tags;
}

/**
 * The ids of the columns the table shows: the link's, else the defaults.
 */
export function getSelectedColumnIds(
  columns: readonly string[] | undefined,
): readonly string[] {
  return columns === undefined || columns.length === 0
    ? DEFAULT_COLUMN_IDS
    : columns;
}

/**
 * Runs a typed GraphQL operation at `VITE_CAELUNDAS_API_URL`, throwing the
 * first error the API reports.
 */
export async function queryApi<
  TResult,
  TVariables extends Record<string, unknown>,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
): Promise<TResult> {
  const environment: Record<string, unknown> = import.meta.env;
  const url = z
    .string()
    .min(1)
    .catch(DEFAULT_CAELUNDAS_API_URL)
    .parse(environment["VITE_CAELUNDAS_API_URL"]);
  const response = await fetch(url, {
    body: JSON.stringify({ query: print(document), variables }),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  const body = responseSchema.parse(await response.json());

  if (body.errors?.[0] !== undefined) {
    throw new Error(body.errors[0].message);
  }

  return z.custom<TResult>().parse(body.data);
}

/**
 * Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers `null`.
 */
export function toEventFilterInput(
  node: EventFilterNode | undefined,
): EventFilterGroupInput | null {
  if (node === undefined) {
    return null;
  }

  if (node.type === "rule") {
    const rule = toRuleInput(node);

    return rule === null ? null : { combinator: "AND", rules: [rule] };
  }

  const groups: EventFilterGroupInput[] = [];
  const rules: EventFilterRuleInput[] = [];

  // Loops rather than mapping callbacks, which would count as one more frame
  // on every nested group's call stack.
  for (const child of node.rules) {
    if (child.type === "group") {
      pushWritten(groups, toEventFilterInput(child));
    } else {
      pushWritten(rules, toRuleInput(child));
    }
  }

  return joinInputs(node.combinator === "or" ? "OR" : "AND", groups, rules);
}

/**
 * Writes the grouping as the API's grouping input, or `null` when there is none.
 */
export function toEventGroupingInput(
  grouping: readonly EventGroupLevelInput[],
): EventGroupingInput | null {
  if (grouping.length === 0) {
    return null;
  }

  const levels: EventGroupLevelInput[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const { depth, field, parent, tags } of grouping) {
    // Written in the loop, not by a function of its own, to keep one frame off the call stack of every grouped read.
    const picked = tags ?? [];

    levels.push({
      ...(depth === undefined ? {} : { depth }),
      field,
      ...(parent === undefined ? {} : { parent }),
      ...(picked.length === 0 ? {} : { tags: [...picked] }),
    });
  }

  return { levels };
}

/**
 * The table's selection: the columns shown and, unless colors read every tag, the tags beneath the tag columns shown.
 */
export function toEventSelectInput(
  columns: readonly string[] | undefined,
  isColored: boolean,
): EventSelectionInput {
  const selected = getSelectedColumnIds(columns);
  const baseIds = new Set<string>(BASE_COLUMNS.map((column) => column.id));
  const chosen = selected.filter((id) => baseIds.has(id));

  return isColored
    ? { columns: chosen }
    : { columns: chosen, tags: selected.filter((id) => !baseIds.has(id)) };
}

/**
 * Puts the date rule, the first and last local day, first among a filter's top-level rules, as the API reads the period from it.
 */
export function withDateRule(
  filter: EventFilterGroupInput | null | undefined,
  days: readonly [string, string],
): EventFilterGroupInput {
  const date: EventFilterRuleInput = {
    filterOperator: "BETWEEN",
    path: [DERIVED_FIELD_IDS.date],
    values: [...days],
  };

  if (filter === null || filter === undefined) {
    return { combinator: "AND", rules: [date] };
  }

  // An OR cannot hold the rule every event must meet, so it nests under an AND.
  if (filter.combinator !== "AND") {
    return { combinator: "AND", groups: [filter], rules: [date] };
  }

  // The layout owns the period, so a date rule of the link's own is not kept: it would narrow the events beyond the range the page shows.
  const others: EventFilterRuleInput[] = [];

  // A loop rather than a filter callback, which would count as one more frame.
  for (const rule of filter.rules ?? []) {
    if (rule.path[0] !== DERIVED_FIELD_IDS.date) {
      others.push(rule);
    }
  }

  return { ...filter, rules: [date, ...others] };
}

// 🔏 Private Functions

/**
 * Joins written groups and rules under a combinator, leaving out the list
 * that holds nothing, or answers `null` when both do.
 */
function joinInputs(
  combinator: EventFilterGroupInput["combinator"],
  groups: readonly EventFilterGroupInput[],
  rules: readonly EventFilterRuleInput[],
): EventFilterGroupInput | null {
  if (groups.length + rules.length === 0) {
    return null;
  }

  return {
    combinator,
    ...(groups.length === 0 ? {} : { groups: [...groups] }),
    ...(rules.length === 0 ? {} : { rules: [...rules] }),
  };
}

/**
 * Adds what was written to a list, unless nothing was.
 */
function pushWritten<TWritten>(
  list: TWritten[],
  written: null | TWritten,
): void {
  if (written !== null) {
    list.push(written);
  }
}

/**
 * Writes one rule, or answers `null` while it is not finished: a range needs
 * both its ends.
 */
function toRuleInput(rule: EventFilterRule): EventFilterRuleInput | null {
  const values = toRuleValues(rule.value);
  const filterOperator = Object.hasOwn(FILTER_OPERATORS, rule.operator)
    ? FILTER_OPERATORS[rule.operator]
    : undefined;
  const isRange = RANGE_OPERATORS.has(rule.operator);

  if (
    filterOperator === undefined ||
    rule.path.length === 0 ||
    values.length === 0 ||
    (isRange && values.length !== 2)
  ) {
    return null;
  }

  return {
    ...(rule.negated === true ? { negated: true } : {}),
    filterOperator,
    path: [...rule.path],
    values,
  };
}

/**
 * Writes the values a rule holds as text, dropping the empty ones.
 */
function toRuleValues(value: EventFilterValue | undefined): string[] {
  const items = Array.isArray(value) ? value : [value];
  const values: string[] = [];

  for (const item of items) {
    if (item !== null && item !== undefined && item !== "") {
      values.push(String(item));
    }
  }

  return values;
}
