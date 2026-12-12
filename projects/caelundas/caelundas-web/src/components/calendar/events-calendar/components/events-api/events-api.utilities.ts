import { print } from "graphql";
import { z } from "zod";

import {
  DatasetDocument,
  EventGroupsDocument,
  EventPageDocument,
  TagRootsDocument,
  ViewsDocument,
} from "../../../../../graphql/generated/operations";
import {
  BASE_COLUMNS,
  DEFAULT_COLUMN_IDS,
} from "../../../../layouts/table/table.constants";
import {
  FILTER_OPERATORS,
  RANGE_OPERATORS,
} from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.constants";
import { DERIVED_FIELD_IDS } from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { toSortLevelInputs } from "../../../../querying/query-bar/components/sort-strip/sort-strip.utilities";
import {
  CACHED_READS,
  PAGES_CACHE,
} from "../calendar-loader/calendar-loader.constants";

import {
  DEFAULT_CAELUNDAS_API_URL,
  responseSchema,
} from "./events-api.constants";

import type {
  CalendarEventFieldsFragment,
  EventFilterGroupInput,
  EventFilterRuleInput,
  EventGroupingInput,
  EventGroupLevelInput,
  EventPageQuery,
  EventSelectionInput,
  FacetFieldsFragment,
  FilterGroupFieldsFragment,
  TagRootsQuery,
  ViewFieldsFragment,
  ViewsQuery,
} from "../../../../../graphql/generated/operations";
import type {
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
  EventFilterValue,
} from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../../querying/query-bar/components/view-strip/components/views/views.types";
import type {
  CalendarEventRecord,
  EventsDataset,
  GroupOrder,
} from "../calendar-loader/calendar-records.types";
import type {
  EventPageRead,
  EventsReadQuery,
  PageQuery,
} from "./events-api.types";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

/**
 * Reads the span and zone of the whole dataset, or nothing when it is empty.
 */
export async function describeDataset(): Promise<EventsDataset | null> {
  const { dataset } = await queryApi(DatasetDocument, {});

  return dataset === null
    ? null
    : {
        count: dataset.count,
        end: new Date(dataset.end),
        start: new Date(dataset.start),
        timezone: dataset.timezone,
      };
}

/**
 * Reads the ids of the groups of a grouping, in the order a sort gives them.
 */
export async function findEventGroups(
  query: EventsReadQuery,
): Promise<GroupOrder[]> {
  const { eventGroups } = await queryApi(EventGroupsDocument, {
    filter: withDateRule(query.filter ?? null, query.days),
    grouping: query.grouping ?? null,
    sort: toSortLevelInputs(query.sort ?? []),
  });

  return eventGroups;
}

/**
 * Reads one page of events with its groups and place, once per query.
 */
export async function findEventPage(
  query: EventsReadQuery & { page: PageQuery },
): Promise<EventPageRead> {
  const key = JSON.stringify(query);
  // Kept without a callback, so the call stack beneath a page read stays short.
  const read =
    getKeptPage(key) ??
    queryApi(EventPageDocument, {
      filter: withDateRule(query.filter ?? null, query.days),
      grouping: query.grouping ?? null,
      page: {
        flat: query.page.flat,
        limit: query.page.size,
        page: query.page.number,
      },
      select: query.select ?? null,
      sort: toSortLevelInputs(query.sort ?? []),
    });

  keepPage(key, read);
  void forgetFailedPage(key, read);

  const { eventPage } = await read;
  const events: CalendarEventRecord[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const event of eventPage.nodes) {
    events.push(toEventRecord(event));
  }

  const { count, limit, page } = eventPage.pageInfo;

  return {
    events,
    groupOrder: eventPage.groups,
    page: { count, number: page, size: limit, total: eventPage.totalCount },
  };
}

/**
 * Reads every tag root and the tags beneath it, each counting the events
 * that meet the date rule, or every event without days.
 */
export async function findFacets(
  days?: readonly [string, string],
): Promise<FacetFieldsFragment[]> {
  const { tagRoots }: TagRootsQuery = await queryApi(TagRootsDocument, {
    filter: days === undefined ? null : withDateRule(null, days),
  });

  return tagRoots;
}

/**
 * Reads the named filters the calendar offers, resolved to the tags of the
 * data, and the one it opens on.
 */
export async function findViews(): Promise<ViewsQuery> {
  return queryApi(ViewsDocument, {});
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
  for (const level of grouping) {
    levels.push(toLevelInput(level));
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
 * Reads a view the API answered as the calendar's own ReUI filter tree,
 * each node given an id from the view's.
 */
export function toView(view: ViewFieldsFragment): ResolvedView {
  return {
    description: view.description,
    filter: toGroup(view.filter, view.id, "0"),
    id: view.id,
    name: view.name,
  };
}

/**
 * Puts the date rule, the first and last local day, first among a filter's top-level rules, as the API reads the period from it.
 */
export function withDateRule(
  filter: EventFilterGroupInput | null,
  days: readonly [string, string],
): EventFilterGroupInput {
  const date: EventFilterRuleInput = {
    filterOperator: "BETWEEN",
    path: [DERIVED_FIELD_IDS.date],
    values: [...days],
  };

  if (filter === null) {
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
 * Drops a page read that failed, so a retry asks the API again.
 */
async function forgetFailedPage(
  key: string,
  read: Promise<EventPageQuery>,
): Promise<void> {
  try {
    await read;
  } catch {
    // A later read of the key stays.
    if (PAGES_CACHE.get(key) === read) {
      PAGES_CACHE.delete(key);
    }
  }
}

/**
 * The page read kept for a query, if any.
 */
function getKeptPage(key: string): Promise<EventPageQuery> | undefined {
  return PAGES_CACHE.get(key);
}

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
 * Keeps a page read as the most recent, dropping the oldest past the limit.
 */
function keepPage(key: string, read: Promise<EventPageQuery>): void {
  PAGES_CACHE.delete(key);
  PAGES_CACHE.set(key, read);

  for (const oldest of PAGES_CACHE.keys()) {
    if (PAGES_CACHE.size <= CACHED_READS) {
      break;
    }

    PAGES_CACHE.delete(oldest);
  }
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
 * Maps an event the API answered to the calendar's record, reading its
 * instants as dates.
 */
function toEventRecord(
  event: CalendarEventFieldsFragment,
): CalendarEventRecord {
  return {
    color: null,
    durationMinutes: event.durationMinutes ?? 0,
    end: new Date(event.end),
    groups: event.groups,
    id: event.id,
    name: event.name ?? "",
    note: event.note,
    start: new Date(event.start),
    tags: event.tags,
    timezone: event.timezone,
  };
}

/**
 * Reads an API filter group as a ReUI group: rules first, then nested groups.
 * `position` locates it in the view.
 */
function toGroup(
  group: FilterGroupFieldsFragment & {
    groups?: null | readonly FilterGroupFieldsFragment[];
  },
  viewId: string,
  position: string,
): EventFilterQuery {
  const nodes: EventFilterNode[] = [];

  // Loops rather than mapping callbacks, which would add a frame beneath every
  // view's call stack.
  for (const rule of group.rules ?? []) {
    nodes.push({
      id: `${viewId}-${position}-${String(nodes.length)}`,
      ...(rule.negated === true ? { negated: true } : {}),
      operator: rule.operator,
      path: [...rule.path],
      type: "rule",
      value: rule.values ?? [],
    });
  }

  for (const child of group.groups ?? []) {
    nodes.push(toGroup(child, viewId, `${position}-${String(nodes.length)}`));
  }

  return {
    combinator: group.combinator === "OR" ? "or" : "and",
    id: `${viewId}-${position}`,
    rules: nodes,
    type: "group",
  };
}

/**
 * Writes one level: the field, and for a tag root the tags it picks or else
 * the depth beneath the root.
 */
function toLevelInput(level: EventGroupLevelInput): EventGroupLevelInput {
  return {
    ...(level.depth === undefined ? {} : { depth: level.depth }),
    field: level.field,
    ...(level.parent === undefined ? {} : { parent: level.parent }),
    ...(level.tags === undefined ||
    level.tags === null ||
    level.tags.length === 0
      ? {}
      : { tags: [...level.tags] }),
  };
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
