import { renderHook } from "@testing-library/react";
import { HttpResponse } from "msw";

import {
  CONSTANTS_CACHE,
  FACETS_CACHE,
  PAGES_CACHE,
} from "../../src/components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.constants";
import { createEventGroupFields } from "../../src/components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";
import {
  mockDatasetQuery,
  mockEventGroupsQuery,
  mockEventPageQuery,
  mockEventsQuery,
  mockGroupPagesQuery,
  mockMetricCatalogQuery,
  mockMetricsQuery,
  mockSkyfieldQuery,
  mockTagRootsQuery,
  mockViewsQuery,
} from "../../src/graphql/generated/mocks";
import { useBuildEventGroups } from "../../src/hooks/query-data/use-event-groups/hooks/use-build-event-groups/use-build-event-groups";
import { serveGraphqlApi } from "../graphql-api";
import {
  findMetrics,
  listMetricParts,
  toMetricGroupNodes,
} from "../metrics/calendar-metrics";
import { METRIC_CATALOG_FIXTURE } from "../metrics/metric-catalog-fixture";

import { DERIVED_FACETS } from "./calendar-builders";
import { FIXTURE_EVENTS, FIXTURE_TAGS } from "./calendar-fixture";
import { answerGroupEvents, answerGroupPages } from "./calendar-group-pages";
import { orderFixtureEvents } from "./calendar-sort";

import type { EventGroupNode } from "../../src/components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  EventFilterGroupInput,
  EventFilterRuleInput,
  EventGroupLevelInput,
  EventGroupsQuery,
  EventGroupsQueryVariables,
  EventPageQueryVariables,
  EventsQuery,
  EventsQueryVariables,
  GroupPagesQueryVariables,
  MetricsInput,
  SkyfieldInput,
  SkyfieldQuery,
  TagRootsQuery,
  TagRootsQueryVariables,
  ViewsQuery,
} from "../../src/graphql/generated/operations";
import type { FixtureEvent, FixtureTag } from "./calendar-fixture";

/**
 * A test's mock API, its requests, and a failure switch.
 */
export interface CalendarApi {
  /**
   * Makes every read fail with the message, until `recover`.
   */
  fail: (message: string) => void;
  recover: () => void;
  requests: {
    catalog: number;
    eventGroups: EventGroupsQueryVariables[];
    eventPages: EventPageQueryVariables[];
    events: EventsQueryVariables[];
    groupPages: GroupPagesQueryVariables[];
    metrics: MetricsInput[];
    skyfield: SkyfieldInput[];
    tagRoots: TagRootsQueryVariables[];
    views: number;
  };
}

/**
 * What a test may change about the API it serves.
 */
export interface CalendarApiOptions {
  /**
   * Fails only the metric catalog's read with this message, the calendar's
   * reads answering as usual.
   */
  catalogError?: string;
  /**
   * Adds a group only the previous period had, with no events now.
   */
  compareOnlyGroups?: boolean;
  defaultId?: string;
  /**
   * How long every events, page or group page read after the first takes, as a slow connection
   * would.
   */
  delay?: number;
  /**
   * Adds groups holding no events to the metrics' answers, as the previous
   * period's groups are when compared.
   */
  emptyGroups?: boolean;
  /**
   * The order the API gives the groups under a sort: the groups' ids, a
   * tree; none, so the groups stay as built, by default.
   */
  eventGroups?: EventGroupsQuery["eventGroups"];
  events?: readonly FixtureEvent[];
  /**
   * Answers the group pages with the groups the metrics' answers have, as the real API's groups are the same across its reads.
   */
  groupsLikeMetrics?: boolean;
  /**
   * Answers no read at all, like an API that is never reached.
   */
  hang?: boolean;
  /**
   * Fails only the metrics' reads with this message, the calendar's reads
   * answering as usual.
   */
  metricsError?: string;
  /**
   * Builds the sky for each request; a bare SVG the size asked for by
   * default.
   */
  skyfield?: (input: SkyfieldInput) => SkyfieldQuery["skyfield"];
  /**
   * Fails only the sky's reads with this message, the calendar's reads
   * answering as usual.
   */
  skyfieldError?: string;
  tags?: readonly FixtureTag[];
  /**
   * The views the API offers, the one with the `defaultId` the
   * view the calendar opens on; none by default.
   */
  views?: readonly View[];
}

/**
 * One place a tag sits in the tag graph.
 */
interface Appearance {
  depth: number;
  parentId: null | string;
  path: string;
  rootId: string;
}

/**
 * A page's group with its count and the groups beneath.
 */
interface PageGroup {
  children: PageGroup[];
  count: number;
  id: string;
}

/**
 * The tag tree's lookups: each tag's ancestors, depth, root and full path.
 */
interface Tree {
  ancestors: (id: string) => readonly string[];
  /** Every place the tag sits: one a path from a root, which a tag under two parents has twice. */
  appearances: (id: string) => readonly Appearance[];
  byId: ReadonlyMap<string, FixtureTag>;
  depth: (id: string) => number;
  path: (id: string) => string;
  root: (id: string) => string;
}

/**
 * One filter view as the API answers it.
 */
type View = ViewsQuery["views"][number];

let served: CalendarApi | undefined;

/**
 * One group key, as the API answers it.
 */
interface GroupKey {
  key: string;
  label: null | string;
  path: null | string;
  rank: null | string;
}

/**
 * Forgets every read the loader keeps, so the next load asks the API again and
 * the requests count the loads.
 */
export function forgetCachedReads(): void {
  CONSTANTS_CACHE.clear();
  FACETS_CACHE.clear();
  PAGES_CACHE.clear();
}

/**
 * The first and last day a request asked for: the values of its filter's top-level date rule.
 */
export function readRequestedDays(
  filter: EventFilterGroupInput | null | undefined,
): string[] | undefined {
  const rule = filter?.rules?.find(({ path }) => path.join(".") === "date");

  return rule?.values ?? undefined;
}

/**
 * The API the test serves last, which a route test reads what was asked of
 * after it renders.
 */
export function readServedApi(): CalendarApi {
  if (served === undefined) {
    throw new Error("No test has served the calendar API");
  }

  return served;
}

/**
 * Serves the calendar API over fixture data, or the options given.
 */
export function serveCalendarApi(
  options: CalendarApiOptions = {},
): CalendarApi {
  const events = options.events ?? FIXTURE_EVENTS;
  const tree = createTree(options.tags ?? FIXTURE_TAGS);
  const roots = [...tree.byId.values()].filter(
    (tag) => tag.parentId === null && (tag.alsoParentIds ?? []).length === 0,
  );
  const api: CalendarApi = {
    fail: (message) => {
      failure = message;
    },
    recover: () => {
      failure = undefined;
    },
    requests: {
      catalog: 0,
      eventGroups: [],
      eventPages: [],
      events: [],
      groupPages: [],
      metrics: [],
      skyfield: [],
      tagRoots: [],
      views: 0,
    },
  };
  let failure: string | undefined;
  const answer = async (data: () => unknown): Promise<Response> => {
    if (options.hang === true) {
      await new Promise(() => {});
    }

    return failure === undefined
      ? HttpResponse.json({ data: data() })
      : HttpResponse.json({ errors: [{ message: failure }] });
  };

  serveGraphqlApi(
    mockDatasetQuery(async () =>
      answer(() => ({ dataset: summarize(events) })),
    ),
    mockEventsQuery(async ({ variables }) => {
      api.requests.events.push(variables);

      if (api.requests.events.length > 1 && (options.delay ?? 0) > 0) {
        await new Promise((resolve) => {
          setTimeout(resolve, options.delay);
        });
      }

      return answer(() => ({
        events: findEvents(events, tree, variables),
      }));
    }),
    mockEventPageQuery(async ({ variables }) => {
      api.requests.eventPages.push(variables);

      if (api.requests.eventPages.length > 1 && (options.delay ?? 0) > 0) {
        await new Promise((resolve) => {
          setTimeout(resolve, options.delay);
        });
      }

      return answer(() => {
        const found = findEvents(events, tree, variables);

        // A group's own events: the page of the events of the one group the parent names.
        if (variables.parent !== undefined && variables.parent !== null) {
          return {
            eventPage: {
              groups: [],
              ...answerGroupEvents(
                buildGroupTree(found, {
                  facets: findFacets(events, tree, roots, {
                    filter: variables.filter,
                  }),
                  levels: variables.grouping?.levels ?? [],
                }),
                found,
                variables,
              ),
            },
          };
        }

        const flat = variables.page?.flat;
        const limit = variables.page?.limit ?? 100;
        const number = variables.page?.page ?? 1;
        const groups = findPageGroups(found, {
          eventGroups: options.eventGroups,
          facets: findFacets(events, tree, roots, {
            filter: variables.filter,
          }),
          // A flat page counts events, and so reads no group tree.
          levels: flat === true ? [] : (variables.grouping?.levels ?? []),
        });
        const rows = groups.length > 0 ? groups : found;
        const count = Math.max(1, Math.ceil(rows.length / limit));
        const place = Math.min(number, count);
        const from = (place - 1) * limit;

        return {
          eventPage: {
            groups: groups.slice(from, from + limit),
            nodes: groups.length > 0 ? found : found.slice(from, from + limit),
            pageInfo: { count, limit, page: place },
            totalCount: rows.length,
          },
        };
      });
    }),
    mockGroupPagesQuery(async ({ variables }) => {
      api.requests.groupPages.push(variables);

      if (api.requests.groupPages.length > 1 && (options.delay ?? 0) > 0) {
        await new Promise((resolve) => {
          setTimeout(resolve, options.delay);
        });
      }

      return answer(() => {
        const found = findEvents(events, tree, variables);

        return {
          eventGroupPages: answerGroupPages(
            options.groupsLikeMetrics === true
              ? toMetricGroupNodes(
                  listMetricParts(
                    options.emptyGroups,
                    options.compareOnlyGroups,
                  ),
                )
              : buildGroupTree(found, {
                  facets: findFacets(events, tree, roots, {
                    filter: variables.filter,
                  }),
                  levels: variables.grouping?.levels ?? [],
                }),
            found,
            variables,
            (group) => listPreviews(group, events, tree),
          ),
        };
      });
    }),
    mockEventGroupsQuery(async ({ variables }) => {
      api.requests.eventGroups.push(variables);

      return answer(() => ({ eventGroups: options.eventGroups ?? [] }));
    }),
    mockMetricCatalogQuery(async () => {
      api.requests.catalog += 1;

      if (options.catalogError !== undefined) {
        return HttpResponse.json({
          errors: [{ message: options.catalogError }],
        });
      }

      return answer(() => ({ metricCatalog: METRIC_CATALOG_FIXTURE }));
    }),
    mockMetricsQuery(async ({ variables }) => {
      api.requests.metrics.push(variables.input);

      if (options.metricsError !== undefined) {
        return HttpResponse.json({
          errors: [{ message: options.metricsError }],
        });
      }

      return answer(() => ({
        metrics: findMetrics(
          variables.input,
          options.emptyGroups,
          options.compareOnlyGroups,
        ),
      }));
    }),
    mockTagRootsQuery(async ({ variables }) => {
      api.requests.tagRoots.push(variables);

      return answer(() => ({
        tagRoots: findFacets(events, tree, roots, variables),
      }));
    }),
    mockViewsQuery(async () => {
      api.requests.views += 1;

      return answer(() => ({
        defaultView:
          options.views?.find(({ id }) => id === options.defaultId) ?? null,
        views: [...(options.views ?? [])],
      }));
    }),
    mockSkyfieldQuery(async ({ variables }) => {
      api.requests.skyfield.push(variables.input);

      if (options.skyfieldError !== undefined) {
        return HttpResponse.json({
          errors: [{ message: options.skyfieldError }],
        });
      }

      return answer(() => ({
        skyfield: (options.skyfield ?? drawBareSky)(variables.input),
      }));
    }),
  );
  served = api;

  return api;
}

/**
 * The groups the events fall in at each level of a grouping, as the web builds them.
 */
function buildGroupTree(
  found: EventsQuery["events"],
  context: Readonly<{
    facets: TagRootsQuery["tagRoots"];
    levels: readonly EventGroupLevelInput[];
  }>,
): EventGroupNode[] {
  if (context.levels.length === 0) {
    return [];
  }

  const records = found.map((event) => ({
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
  }));
  const { buildEventGroups } = renderHook(() => useBuildEventGroups()).result
    .current;

  return buildEventGroups(
    records,
    context.levels.map((level) => ({
      ...(typeof level.depth === "number" ? { depth: level.depth } : {}),
      field: level.field,
      ...(typeof level.parent === "string" ? { parent: level.parent } : {}),
      tags: [...(level.tags ?? [])],
    })),
    createEventGroupFields(context.facets),
  );
}

/**
 * The tree's lookups: each tag's ancestors, depth, root and full path.
 */
function createTree(tags: readonly FixtureTag[]): Tree {
  const byId = new Map(tags.map((tag) => [tag.id, tag]));
  const parentsOf = (id: string): readonly string[] => {
    const tag = byId.get(id);

    return [tag?.parentId ?? null, ...(tag?.alsoParentIds ?? [])].filter(
      (parent) => parent !== null,
    );
  };
  const ancestors = (id: string): readonly string[] => [
    ...new Set(
      parentsOf(id).flatMap((parent) => [parent, ...ancestors(parent)]),
    ),
  ];
  const appearances = (id: string): readonly Appearance[] => {
    const name = byId.get(id)?.name ?? id;
    const parents = parentsOf(id);

    return parents.length === 0
      ? [{ depth: 0, parentId: null, path: name, rootId: id }]
      : parents
          .flatMap((parent) =>
            appearances(parent).map((above) => ({
              depth: above.depth + 1,
              parentId: parent,
              path: `${above.path} / ${name}`,
              rootId: above.rootId,
            })),
          )
          .toSorted(
            (left, right) =>
              left.depth - right.depth || left.path.localeCompare(right.path),
          );
  };

  return {
    ancestors,
    appearances,
    byId,
    depth: (id) => appearances(id)[0]?.depth ?? 0,
    path: (id) => appearances(id)[0]?.path ?? id,
    root: (id) => appearances(id)[0]?.rootId ?? id,
  };
}

/**
 * A bare sky the size asked for, with the measurements of an unclamped one.
 */
function drawBareSky(input: SkyfieldInput): SkyfieldQuery["skyfield"] {
  const svg = `<svg data-latitude="${String(input.latitudeDegrees ?? 90)}" data-still="${String(input.still ?? false)}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(input.width)} ${String(input.height)}"><rect fill="#000" height="${String(input.height)}" width="${String(input.width)}"/></svg>`;

  return {
    measurements: {
      bottomAltitudeDegrees: input.bottomAltitudeDegrees ?? 0,
      fieldOfViewClamped: false,
      fieldOfViewLimitDegrees: 89,
      periodSeconds: 600,
      poleDistanceAboveScreen: 0,
      realTimeMultiple: 1,
      segmentsDrawn: 0,
      starsDrawn: 0,
      starsInCatalog: 0,
      svgLength: svg.length,
      topAltitudeDegrees: 90,
      verticalFieldOfViewDegrees: input.verticalFieldOfViewDegrees ?? 90,
    },
    svg,
  };
}

/**
 * The events that overlap the period and meet the filter, earliest first,
 * with their tags and the keys of every grouping level.
 */
function findEvents(
  events: readonly FixtureEvent[],
  tree: Tree,
  variables: EventsQueryVariables,
): EventsQuery["events"] {
  const levels = [
    ...(variables.grouping?.levels ?? []),
    ...(variables.grouping?.colorBy === null ||
    variables.grouping?.colorBy === undefined
      ? []
      : [variables.grouping.colorBy]),
  ];

  const columns = variables.select?.columns;
  const selectedPaths = variables.select?.tags?.flatMap((id) =>
    tree.appearances(id.replace("tag:", "")).map((one) => one.path),
  );
  const found = events
    .filter((event) => matches(event, tree, variables.filter))
    .toSorted(
      (left, right) =>
        left.start.localeCompare(right.start) ||
        left.name.localeCompare(right.name),
    )
    .map((event) => {
      const minutes = Math.round(
        (new Date(event.end).getTime() - new Date(event.start).getTime()) /
          60_000,
      );

      return {
        durationMinutes:
          columns === undefined ||
          columns === null ||
          columns.includes("duration")
            ? minutes
            : null,
        end: event.end,
        groups: levels.map((level) => findGroupKeys(event, tree, level)),
        id: event.id,
        name:
          columns === undefined || columns === null || columns.includes("name")
            ? event.name
            : null,
        note: event.note,
        start: event.start,
        startLocalDay: readLocalDay(event),
        startLocalHour: Number(readLocalHour(event)),
        tags: event.tagIds
          .flatMap((id) =>
            tree.appearances(id).map((appearance) => ({
              depth: appearance.depth,
              id,
              name: tree.byId.get(id)?.name ?? id,
              path: appearance.path,
            })),
          )
          .filter(
            (tag) =>
              selectedPaths === undefined ||
              selectedPaths.some((path) => tag.path.startsWith(`${path} / `)),
          )
          .toSorted((left, right) => left.path.localeCompare(right.path)),
        timezone: event.timezone,
      };
    });

  return orderFixtureEvents(found, variables.sort);
}

/**
 * The tags every root offers beneath it, counted over the events of the
 * period that meet the filter.
 */
function findFacets(
  events: readonly FixtureEvent[],
  tree: Tree,
  roots: readonly FixtureTag[],
  variables: TagRootsQueryVariables,
): TagRootsQuery["tagRoots"] {
  const counted = events.filter((event) =>
    matches(event, tree, variables.filter),
  );

  const found = roots
    .toSorted((left, right) => left.name.localeCompare(right.name))
    .map((root) => ({
      icon: null,
      id: root.id,
      isDerived: false,
      ...toFlags(root),
      name: root.name,
      note: null,
      values: [...tree.byId.values()]
        .flatMap((tag) =>
          tree
            .appearances(tag.id)
            .filter(
              (appearance) =>
                appearance.rootId === root.id && appearance.depth > 0,
            )
            .map((appearance) => ({ appearance, tag })),
        )
        .toSorted((left, right) =>
          left.appearance.path.localeCompare(right.appearance.path),
        )
        .map(({ appearance, tag }) => ({
          alsoUnder: tree
            .appearances(tag.id)
            .filter((other) => other.parentId !== appearance.parentId)
            .map((other) =>
              other.path.slice(0, other.path.length - tag.name.length - 3),
            ),
          count: counted.filter((event) =>
            listEventTags(event, tree).has(tag.id),
          ).length,
          depth: appearance.depth,
          icon: null,
          id: tag.id,
          ...toFlags(tag),
          name: tag.name,
          note: null,
          path: appearance.path.slice(root.name.length + " / ".length),
        })),
    }));

  return [...found, ...DERIVED_FACETS];
}

/**
 * The groups an event falls in at one level of a grouping.
 */
function findGroupKeys(
  event: FixtureEvent,
  tree: Tree,
  level: EventGroupLevelInput,
): GroupKey[] {
  if (!level.field.startsWith("tag:")) {
    return [
      {
        key: readDerivedKey(event, level.field),
        label: null,
        path: null,
        rank: null,
      },
    ];
  }

  const rootId = level.field.slice("tag:".length);
  const picked =
    level.tags === null || level.tags === undefined || level.tags.length === 0
      ? undefined
      : level.tags;
  // Picked tags are read from every root, roots included, as the API does.
  const carried = [...listEventTags(event, tree)].filter(
    (id) =>
      picked !== undefined || (tree.root(id) === rootId && tree.depth(id) > 0),
  );
  const depth = level.depth ?? 1;

  const asKey = (id: string, path: string): GroupKey => ({
    key: id,
    label: tree.byId.get(id)?.name ?? id,
    path,
    rank: null,
  });

  if (level.parent !== null && level.parent !== undefined) {
    return carried.flatMap((id) => {
      const appearance = tree
        .appearances(id)
        .find((candidate) => candidate.parentId === level.parent);

      return appearance === undefined ? [] : [asKey(id, appearance.path)];
    });
  }

  if (picked !== undefined) {
    return carried
      .filter((id) => picked.includes(id))
      .map((id) => asKey(id, tree.path(id)));
  }

  // A tag under two parents has a path a place; a level keeps the one at its depth, else the first.
  return carried.flatMap((id) => {
    const places = tree
      .appearances(id)
      .filter((place) => place.rootId === rootId && place.depth > 0);
    const exact = places.find((place) => place.depth === depth);
    const shallower = places[0];
    const leaf =
      shallower !== undefined &&
      shallower.depth < depth &&
      !carried.some((other) => tree.ancestors(other).includes(id));
    const place = exact ?? (leaf ? shallower : undefined);

    return place === undefined ? [] : [asKey(id, place.path)];
  });
}

/**
 * The page's groups as the API counts them: its own tree, or the order a test fixes.
 */
function findPageGroups(
  found: EventsQuery["events"],
  context: Readonly<{
    eventGroups: EventGroupsQuery["eventGroups"] | undefined;
    facets: TagRootsQuery["tagRoots"];
    levels: readonly EventGroupLevelInput[];
  }>,
): PageGroup[] {
  const built = buildGroupTree(found, context);

  if (built.length === 0) {
    return [];
  }

  const counts = new Map<string, number>();
  const queue = [...built];

  for (let node = queue.shift(); node !== undefined; node = queue.shift()) {
    counts.set(node.id, node.count);
    queue.push(...node.children);
  }

  const count = (group: {
    children?: readonly { id: string }[] | undefined;
    id: string;
  }): PageGroup => ({
    children: (group.children ?? []).map((child) => count(child)),
    count: counts.get(group.id) ?? 0,
    id: group.id,
  });

  return (context.eventGroups ?? built).map((group) => count(group));
}

/**
 * Every tag an event carries, the ones it was given and all above them.
 */
function listEventTags(event: FixtureEvent, tree: Tree): Set<string> {
  const tags = new Set<string>();

  for (const id of event.tagIds) {
    tags.add(id);

    for (const ancestor of tree.ancestors(id)) {
      tags.add(ancestor);
    }
  }

  return tags;
}

/**
 * The child tags beneath a tag group that its events carry, each with how many of them do.
 */
function listPreviews(
  group: EventGroupNode,
  events: readonly FixtureEvent[],
  tree: Tree,
): { key: string; label: string; path: string; share: number }[] {
  const ids = new Set(group.events.map((event) => event.id));
  const own = events.filter((event) => ids.has(event.id));
  const previews: {
    key: string;
    label: string;
    path: string;
    share: number;
  }[] = [];

  for (const [id, tag] of tree.byId) {
    const share = own.filter((event) =>
      listEventTags(event, tree).has(id),
    ).length;

    if (tag.parentId === group.key && share > 0) {
      previews.push({ key: id, label: tag.name, path: tree.path(id), share });
    }
  }

  return previews;
}

/**
 * Whether an event meets a filter's tag and text rules; other fields keep every event.
 */
function matches(
  event: FixtureEvent,
  tree: Tree,
  group: EventFilterGroupInput | null | undefined,
): boolean {
  if (group === null || group === undefined) {
    return true;
  }

  const results = [
    ...(group.rules ?? []).map((rule) => matchesRule(event, tree, rule)),
    ...(group.groups ?? []).map((child) => matches(event, tree, child)),
  ];

  return group.combinator === "OR"
    ? results.length === 0 || results.includes(true)
    : !results.includes(false);
}

/**
 * Whether an event meets one rule.
 */
function matchesRule(
  event: FixtureEvent,
  tree: Tree,
  rule: EventFilterRuleInput,
): boolean {
  const values = rule.values ?? [];
  const [field = ""] = rule.path;
  let held = true;

  if (field.startsWith("tag:")) {
    const tags = listEventTags(event, tree);
    const operator: string = rule.filterOperator;

    switch (operator) {
      case "HAS_ALL_OF": {
        held = values.every((value) => tags.has(value));

        break;
      }
      case "IS_ANY_OF": {
        held = values.some((value) => tags.has(value));

        break;
      }
      case "IS_NONE_OF": {
        held = !values.some((value) => tags.has(value));

        break;
      }
      // No default
    }
  } else if (field === "date" && values.length === 2) {
    const [from = "", to = ""] = values;
    const overlapsRange =
      readLocalDay({ ...event, start: event.end }) >= from &&
      readLocalDay(event) <= to;

    held =
      rule.filterOperator === "NOT_BETWEEN" ? !overlapsRange : overlapsRange;
  } else if (field === "text") {
    const needle = (values[0] ?? "").toLowerCase();
    const found = `${event.name} ${event.note}`.toLowerCase().includes(needle);

    held = rule.filterOperator === "NOT_CONTAINS" ? !found : found;
  }

  return rule.negated === true ? !held : held;
}

/**
 * The key of a derived field for an event, read in the zone it was observed
 * in; keys sort in time order as text.
 */
function readDerivedKey(event: FixtureEvent, field: string): string {
  const day = readLocalDay(event);
  const date = new Date(`${day}T00:00:00Z`);

  switch (field) {
    case "day": {
      return day;
    }
    case "hour": {
      return readLocalHour(event);
    }
    case "month": {
      return day.slice(0, 7);
    }
    case "week": {
      date.setUTCDate(date.getUTCDate() - date.getUTCDay());

      return date.toISOString().slice(0, 10);
    }
    case "weekday": {
      return String(date.getUTCDay());
    }
    default: {
      return day.slice(0, 4);
    }
  }
}

/**
 * The calendar day an event starts on in its own zone, as `YYYY-MM-DD`.
 */
function readLocalDay(event: FixtureEvent): string {
  return new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: event.timezone,
    year: "numeric",
  }).format(new Date(event.start));
}

/**
 * The hour an event starts in in its own zone, two digits.
 */
function readLocalHour(event: FixtureEvent): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    hourCycle: "h23",
    timeZone: event.timezone,
  }).format(new Date(event.start));
}

/**
 * The span and zone of the events, or nothing for none.
 */
function summarize(
  events: readonly FixtureEvent[],
): null | { count: number; end: string; start: string; timezone: string } {
  const first = events[0];

  if (first === undefined) {
    return null;
  }

  return {
    count: events.length,
    end:
      events
        .map(({ end }) => end)
        .toSorted()
        .at(-1) ?? first.end,
    start: events.map(({ start }) => start).toSorted()[0] ?? first.start,
    timezone: first.timezone,
  };
}

/**
 * What each menu offers of a fixture tag: every menu unless the tag hides from it.
 */
function toFlags(tag: FixtureTag): {
  isDefaultGroup: boolean;
  isFilterable: boolean;
  isGroupable: boolean;
  isSelectable: boolean;
  isSortable: boolean;
} {
  const hidden = tag.hiddenFrom ?? [];

  return {
    isDefaultGroup: !hidden.includes("default"),
    isFilterable: !hidden.includes("filter"),
    isGroupable: !hidden.includes("group"),
    isSelectable: !hidden.includes("select"),
    isSortable: !hidden.includes("sort"),
  };
}
