import { HttpResponse } from "msw";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

import {
  CALENDAR_EVENTS_CACHE,
  CONSTANTS_CACHE,
  FACETS_CACHE,
  PENDING_CALENDAR_BATCH,
} from "../../../src/components/layout-groups-provider/hooks/use-group-levels/events-api.constants";
import {
  CalendarEventsDocument,
  DatasetDocument,
  EventPageDocument,
  EventsDocument,
  GroupPagesDocument,
  MetricCatalogDocument,
  MetricsDocument,
  SkyfieldDocument,
  TagRootsDocument,
  TagsDocument,
} from "../../../src/graphql/generated/operations";
import { caelundasApi } from "../../api/caelundas-api";
import { serveGraphqlApi } from "../../api/graphql-api";
import {
  findMetrics,
  listMetricParts,
  readPreviousShare,
  toMetricGroupNodes,
  toValues,
} from "../../metrics/calendar-metrics";
import { METRIC_CATALOG_FIXTURE } from "../../metrics/metric-catalog-fixture";
import { DERIVED_FACETS } from "../calendar-builders";
import { FIXTURE_EVENTS, FIXTURE_TAGS } from "../calendar-fixture";

import {
  answerCalendarEvents,
  extractCalendarEventsCalls,
  filterCalendarFixtureEvents,
} from "./calendar-events-api";
import { answerGroupEvents, answerGroupPages } from "./calendar-group-pages";
import { buildGroupTree } from "./calendar-group-tree";
import { orderFixtureEvents } from "./calendar-sort";

import type { EventGroupNode } from "../../../src/components/query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type {
  CalendarEventsQueryVariables,
  EventFilterGroupInput,
  EventFilterRuleInput,
  EventGroupLevelInput,
  EventPageQueryVariables,
  EventsQuery,
  EventsQueryVariables,
  GroupPagesQueryVariables,
  MetricsInput,
  SkyfieldInput,
  SkyfieldQuery,
  TagRootsQuery,
  TagRootsQueryVariables,
  TagsQueryVariables,
} from "../../../src/graphql/generated/operations";
import type { FixtureEvent, FixtureTag } from "../calendar-fixture";

/**
 * A test's mock API, its requests, and a failure switch.
 */
export interface CalendarApi {
  /**
   * Makes every read fail with the message, until `recover`.
   */
  fail: (message: string) => void;
  /**
   * Holds the next page response until released; `requested` resolves on arrival.
   */
  hold: (kind: "eventPages" | "groupPages") => {
    release: () => void;
    requested: Promise<void>;
  };
  /**
   * How many page reads wait for an answer at once, and the most event page reads that ever did.
   */
  pending: {
    eventPages: number;
    groupPages: number;
    /**
     * How many group page reads waited when each event page read was asked.
     */
    groupPagesAtEventPage: number[];
    maximumEventPages: number;
  };
  recover: () => void;
  requests: {
    calendarEvents: CalendarEventsQueryVariables[];
    calendarEventsBatches: number;
    catalog: number;
    eventPages: EventPageQueryVariables[];
    events: EventsQueryVariables[];
    groupPages: GroupPagesQueryVariables[];
    metrics: MetricsInput[];
    skyfield: SkyfieldInput[];
    tagRoots: TagRootsQueryVariables[];
    tags: TagsQueryVariables[];
  };
  /**
   * Waits for every request in flight or starting to finish.
   */
  settle: () => Promise<void>;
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
   * How many milliseconds every page read of events takes, the first included.
   */
  eventPagesDelay?: number;
  events?: readonly FixtureEvent[];
  /**
   * How many milliseconds every group page read takes, the first included.
   */
  groupPagesDelay?: number;
  /**
   * Fails only the group pages' reads with this message, the calendar's other reads
   * answering as usual.
   */
  groupPagesError?: string;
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
   * Holds the answer of every metrics read after the first until this settles.
   */
  metricsGate?: Promise<unknown>;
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

let served: CalendarApi | undefined;

const DAY_FORMATS = new Map<string, Intl.DateTimeFormat>();
const HOUR_FORMATS = new Map<string, Intl.DateTimeFormat>();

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
  CALENDAR_EVENTS_CACHE.clear();
  PENDING_CALENDAR_BATCH.current = undefined;
  CONSTANTS_CACHE.clear();
  FACETS_CACHE.clear();
}

/**
 * Whether a `calendarEvents` call is a dataset span/count probe (no filtering, no grouping, and `events`/`first-start`/`last-start`).
 */
export function isCalendarEventsDatasetCall(
  variables: CalendarEventsQueryVariables,
): boolean {
  const metrics = readCalendarEventsMetrics(variables.selection);

  return (
    (variables.filtering === undefined || variables.filtering === null) &&
    (!Array.isArray(variables.grouping) || variables.grouping.length === 0) &&
    metrics.includes("events") &&
    metrics.includes("first-start") &&
    metrics.includes("last-start")
  );
}

/**
 * Whether a `calendarEvents` call is a flat ungrouped event-page request (no grouping and no metrics).
 */
export function isCalendarEventsEventPageCall(
  variables: CalendarEventsQueryVariables,
): boolean {
  return (
    (!Array.isArray(variables.grouping) || variables.grouping.length === 0) &&
    readCalendarEventsMetrics(variables.selection).length === 0
  );
}

/**
 * Whether a `calendarEvents` call is a grouped request.
 */
export function isCalendarEventsGroupCall(
  variables: CalendarEventsQueryVariables,
): boolean {
  return Array.isArray(variables.grouping) && variables.grouping.length > 0;
}

/**
 * Whether a `calendarEvents` call is an ungrouped metric-totals request.
 */
export function isCalendarEventsTotalsCall(
  variables: CalendarEventsQueryVariables,
): boolean {
  return (
    !isCalendarEventsDatasetCall(variables) &&
    (!Array.isArray(variables.grouping) || variables.grouping.length === 0) &&
    readCalendarEventsMetrics(variables.selection).length > 0
  );
}

/**
 * The first and last day a `calendarEvents` call asked for: the values of its top-level date rule.
 */
export function readCalendarEventsDays(
  filtering: CalendarEventsQueryVariables["filtering"],
): string[] | undefined {
  const items = Array.isArray(filtering)
    ? filtering
    : filtering === undefined || filtering === null
      ? []
      : [filtering];
  const rule = items.find(
    (item) => item.field === "date" && item.operator === "BETWEEN",
  );

  return rule?.values ?? undefined;
}

/**
 * Metric slugs requested in a `calendarEvents` call's `selection`.
 */
export function readCalendarEventsMetrics(
  selection: CalendarEventsQueryVariables["selection"],
): string[] {
  const items = Array.isArray(selection)
    ? selection
    : selection === undefined || selection === null
      ? []
      : [selection];

  return items
    .map((item) => item.metric)
    .filter((metric): metric is string => typeof metric === "string");
}

/**
 * The open-group filter keys (`HAS_ANY_OF` without a field) a `calendarEvents` call carries.
 */
export function readCalendarEventsOpenKeys(
  filtering: CalendarEventsQueryVariables["filtering"],
): string[] {
  const items = Array.isArray(filtering)
    ? filtering
    : filtering === undefined || filtering === null
      ? []
      : [filtering];

  return items
    .filter(
      (item) =>
        (item.field === undefined ||
          item.field === null ||
          item.field === "") &&
        item.operator === "HAS_ANY_OF" &&
        item.negated !== true,
    )
    .flatMap((item) => item.values ?? []);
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
  const held: Record<
    "eventPages" | "groupPages",
    { arrive: () => void; wait: Promise<void> }[]
  > = {
    eventPages: [],
    groupPages: [],
  };
  const waitForRelease = async (
    kind: "eventPages" | "groupPages",
  ): Promise<void> => {
    const gate = held[kind].shift();

    if (gate !== undefined) {
      gate.arrive();
      await gate.wait;
    }
  };
  const api: CalendarApi = {
    fail: (message) => {
      failure = message;
    },
    hold: (kind) => {
      let arrive = (): void => {};
      let release = (): void => {};
      const requested = new Promise<void>((resolve) => {
        arrive = resolve;
      });
      const wait = new Promise<void>((resolve) => {
        release = resolve;
      });

      held[kind].push({ arrive, wait });

      return { release, requested };
    },
    pending: {
      eventPages: 0,
      groupPages: 0,
      groupPagesAtEventPage: [],
      maximumEventPages: 0,
    },
    recover: () => {
      failure = undefined;
    },
    requests: {
      calendarEvents: [],
      calendarEventsBatches: 0,
      catalog: 0,
      eventPages: [],
      events: [],
      groupPages: [],
      metrics: [],
      skyfield: [],
      tagRoots: [],
      tags: [],
    },
    settle: settleGraphqlMockServer,
  };
  let failure: string | undefined;
  let metricsBatches = 0;
  const answer = async (data: () => unknown): Promise<Response> => {
    if (options.hang === true) {
      await new Promise(() => {});
    }

    return failure === undefined
      ? HttpResponse.json({ data: data() })
      : HttpResponse.json({ errors: [{ message: failure }] });
  };
  const handleCalendarEvents = async (
    query: string,
    variables: Record<string, unknown>,
  ): Promise<Response | undefined> => {
    const calls = extractCalendarEventsCalls(query, variables);

    if (calls.length === 0) {
      return undefined;
    }

    api.requests.calendarEventsBatches += 1;

    for (const call of calls) {
      api.requests.calendarEvents.push(call.variables);
    }

    const hasGrouped = calls.some((call) =>
      isCalendarEventsGroupCall(call.variables),
    );
    const hasMetrics = calls.some((call) =>
      isCalendarEventsTotalsCall(call.variables),
    );
    const hasEventPage = calls.some((call) =>
      isCalendarEventsEventPageCall(call.variables),
    );

    if (hasGrouped) {
      api.pending.groupPages += 1;
    }

    if (hasEventPage) {
      api.pending.eventPages += 1;
      api.pending.groupPagesAtEventPage.push(api.pending.groupPages);
      api.pending.maximumEventPages = Math.max(
        api.pending.maximumEventPages,
        api.pending.eventPages,
      );
    }

    if (hasMetrics) {
      metricsBatches += 1;

      if (options.metricsGate !== undefined && metricsBatches > 1) {
        await options.metricsGate;
      }
    }

    if (api.requests.calendarEventsBatches > 1 && (options.delay ?? 0) > 0) {
      await new Promise((resolve) => {
        setTimeout(resolve, options.delay);
      });
    }

    if (hasGrouped && (options.groupPagesDelay ?? 0) > 0) {
      await new Promise((resolve) => {
        setTimeout(resolve, options.groupPagesDelay);
      });
    }

    if (hasEventPage && (options.eventPagesDelay ?? 0) > 0) {
      await new Promise((resolve) => {
        setTimeout(resolve, options.eventPagesDelay);
      });
    }

    if (hasGrouped) {
      api.pending.groupPages -= 1;
    }

    if (hasEventPage) {
      api.pending.eventPages -= 1;
    }

    if (options.hang === true) {
      await new Promise(() => {});
    }

    if (hasMetrics && options.metricsError !== undefined) {
      return HttpResponse.json({
        errors: [{ message: options.metricsError }],
      });
    }

    if (hasGrouped && options.groupPagesError !== undefined) {
      return HttpResponse.json({
        errors: [{ message: options.groupPagesError }],
      });
    }

    if (failure !== undefined) {
      return HttpResponse.json({ errors: [{ message: failure }] });
    }

    try {
      const data: Record<string, unknown> = {};

      for (const call of calls) {
        data[call.alias] =
          options.groupsLikeMetrics === true &&
          (isCalendarEventsGroupCall(call.variables) ||
            isCalendarEventsTotalsCall(call.variables))
            ? answerMetricCalendarEvents(call.variables, options)
            : answerCalendarEvents(events, tree, call.variables);
      }

      return HttpResponse.json({ data });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      return HttpResponse.json({ errors: [{ message }] });
    }
  };

  serveGraphqlApi(
    caelundasApi.query(CalendarEventsDocument, async ({ query, variables }) =>
      handleCalendarEvents(query, variables),
    ),
    caelundasApi.query(DatasetDocument, async () =>
      answer(() => ({ dataset: summarize(events) })),
    ),
    caelundasApi.query(EventsDocument, async ({ variables }) => {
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
    caelundasApi.query(EventPageDocument, async ({ variables }) => {
      api.requests.eventPages.push(variables);
      api.pending.eventPages += 1;
      api.pending.groupPagesAtEventPage.push(api.pending.groupPages);
      api.pending.maximumEventPages = Math.max(
        api.pending.maximumEventPages,
        api.pending.eventPages,
      );

      await waitForRelease("eventPages");

      if (api.requests.eventPages.length > 1 && (options.delay ?? 0) > 0) {
        await new Promise((resolve) => {
          setTimeout(resolve, options.delay);
        });
      }

      if ((options.eventPagesDelay ?? 0) > 0) {
        await new Promise((resolve) => {
          setTimeout(resolve, options.eventPagesDelay);
        });
      }

      api.pending.eventPages -= 1;

      return answer(() => {
        const found = findEvents(events, tree, variables);

        // A group's own events: the page of the events of the one group the parent names.
        if (variables.parent !== undefined && variables.parent !== null) {
          return {
            eventPage: {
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

        const limit = variables.page?.limit ?? 100;
        const count = Math.max(1, Math.ceil(found.length / limit));
        const place = Math.min(variables.page?.page ?? 1, count);
        const from = (place - 1) * limit;

        return {
          eventPage: {
            nodes: found.slice(from, from + limit),
            pageInfo: { count, limit, page: place },
            totalCount: found.length,
          },
        };
      });
    }),
    caelundasApi.query(GroupPagesDocument, async ({ variables }) => {
      api.requests.groupPages.push(variables);
      api.pending.groupPages += 1;

      await waitForRelease("groupPages");

      if (api.requests.groupPages.length > 1 && (options.delay ?? 0) > 0) {
        await new Promise((resolve) => {
          setTimeout(resolve, options.delay);
        });
      }

      if ((options.groupPagesDelay ?? 0) > 0) {
        await new Promise((resolve) => {
          setTimeout(resolve, options.groupPagesDelay);
        });
      }

      api.pending.groupPages -= 1;

      if (options.groupPagesError !== undefined) {
        return HttpResponse.json({
          errors: [{ message: options.groupPagesError }],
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
    caelundasApi.query(MetricCatalogDocument, async () => {
      api.requests.catalog += 1;

      if (options.catalogError !== undefined) {
        return HttpResponse.json({
          errors: [{ message: options.catalogError }],
        });
      }

      return answer(() => ({ metricCatalog: METRIC_CATALOG_FIXTURE }));
    }),
    caelundasApi.query(MetricsDocument, async ({ variables }) => {
      api.requests.metrics.push(variables.input);

      if (
        options.metricsGate !== undefined &&
        api.requests.metrics.length > 1
      ) {
        await options.metricsGate;
      }

      if (options.metricsError !== undefined) {
        return HttpResponse.json({
          errors: [{ message: options.metricsError }],
        });
      }

      return answer(() => ({
        metrics: findMetrics(variables.input),
      }));
    }),
    caelundasApi.query(TagRootsDocument, async ({ variables }) => {
      api.requests.tagRoots.push(variables);

      return answer(() => ({
        tagRoots: findFacets(events, tree, roots, variables),
      }));
    }),
    caelundasApi.query(TagsDocument, async ({ variables }) => {
      api.requests.tags.push(variables);

      return answer(() => ({
        tags: countFacets(
          filterCalendarFixtureEvents(events, tree, variables.filtering),
          tree,
          roots,
        ),
      }));
    }),
    caelundasApi.query(SkyfieldDocument, async ({ variables }) => {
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
    caelundasApi.operation(async ({ query, variables }) =>
      handleCalendarEvents(query, variables),
    ),
  );
  served = api;

  return api;
}

/**
 * Answers one grouped or totals `calendarEvents` call over the synthetic metrics tree.
 */
function answerMetricCalendarEvents(
  variables: CalendarEventsQueryVariables,
  options: CalendarApiOptions,
): {
  eventPage: null | {
    nodes: never[];
    pageInfo: { count: number; limit: number; page: number };
    totalCount: number;
  };
  groupPage: null | {
    nodes: {
      key: string;
      label: string;
      values: {
        metric: string;
        previous: null | number;
        value: null | number;
      }[];
    }[];
    pageInfo: { count: number; limit: number; page: number };
    totalCount: number;
  };
  timezone: string;
  values: { metric: string; previous: null | number; value: null | number }[];
} {
  const filtering = Array.isArray(variables.filtering)
    ? variables.filtering
    : variables.filtering === undefined || variables.filtering === null
      ? []
      : [variables.filtering];
  const metrics = readCalendarEventsMetrics(variables.selection);
  const dateRule = filtering.find(
    (item) => item.field === "date" && item.operator === "BETWEEN",
  );
  const isPrevious = (dateRule?.values?.[0] ?? "2026-03-01") < "2026-03-01";
  const limit = variables.pagination?.limit ?? 100;
  const metricSlugs = metrics.length > 0 ? metrics : ["events"];

  if (!Array.isArray(variables.grouping) || variables.grouping.length === 0) {
    const values = isPrevious
      ? toValues(metricSlugs, { compare: true, share: 10 }).map((item) => ({
          metric: item.metric,
          previous: null,
          value: item.previous,
        }))
      : toValues(metricSlugs, { compare: false, share: 10 });

    return {
      eventPage: {
        nodes: [],
        pageInfo: { count: 1, limit, page: 1 },
        totalCount: 0,
      },
      groupPage: null,
      timezone: "America/New_York",
      values,
    };
  }

  const openKeys = filtering
    .filter(
      (item) =>
        (item.field === undefined ||
          item.field === null ||
          item.field === "") &&
        item.operator === "HAS_ANY_OF" &&
        item.negated !== true,
    )
    .flatMap((item) => item.values ?? []);
  const firstLevel = Array.isArray(variables.grouping[0])
    ? variables.grouping[0]
    : [];
  const isPreviewCall =
    firstLevel.length === 1 &&
    firstLevel[0] !== undefined &&
    openKeys.includes(firstLevel[0]);

  if (isPreviewCall) {
    return {
      eventPage: null,
      groupPage: {
        nodes: [],
        pageInfo: { count: 1, limit, page: 1 },
        totalCount: 0,
      },
      timezone: "America/New_York",
      values: [],
    };
  }

  let current = listMetricParts(options.emptyGroups, options.compareOnlyGroups);

  for (const key of openKeys) {
    const match = current.find((part) => part.id.split(":").at(-1) === key);

    current = match?.parts ?? [];
  }

  const nodes: {
    key: string;
    label: string;
    values: { metric: string; previous: null | number; value: null | number }[];
  }[] = [];

  for (const part of current) {
    const key = part.id.split(":").at(-1) ?? "";
    const previousShare = readPreviousShare(part.id);

    if (!isPrevious && previousShare !== undefined && part.share === 0) {
      continue;
    }

    const values = isPrevious
      ? previousShare === undefined
        ? toValues(metricSlugs, { compare: true, share: part.share }).map(
            (item) => ({
              metric: item.metric,
              previous: null,
              value: item.previous,
            }),
          )
        : toValues(metricSlugs, { compare: false, share: previousShare })
      : toValues(metricSlugs, { compare: false, share: part.share });

    nodes.push({ key, label: part.label, values });
  }

  const count = Math.max(1, Math.ceil(nodes.length / limit));
  const page = Math.min(variables.pagination?.page ?? 1, count);
  const from = (page - 1) * limit;

  return {
    eventPage: null,
    groupPage: {
      nodes: nodes.slice(from, from + limit),
      pageInfo: { count, limit, page },
      totalCount: nodes.length,
    },
    timezone: "America/New_York",
    values: [],
  };
}

/**
 * The tags every root offers beneath it, counted over already-matched events.
 */
function countFacets(
  counted: readonly FixtureEvent[],
  tree: Tree,
  roots: readonly FixtureTag[],
): TagRootsQuery["tagRoots"] {
  const counts = new Map<string, number>();

  for (const event of counted) {
    for (const tagId of listEventTags(event, tree)) {
      counts.set(tagId, (counts.get(tagId) ?? 0) + 1);
    }
  }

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
          count: counts.get(tag.id) ?? 0,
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
  return countFacets(
    events.filter((event) => matches(event, tree, variables.filter)),
    tree,
    roots,
  );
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
  let format = DAY_FORMATS.get(event.timezone);

  if (format === undefined) {
    format = new Intl.DateTimeFormat("en-CA", {
      day: "2-digit",
      month: "2-digit",
      timeZone: event.timezone,
      year: "numeric",
    });
    DAY_FORMATS.set(event.timezone, format);
  }

  return format.format(new Date(event.start));
}

/**
 * The hour an event starts in in its own zone, two digits.
 */
function readLocalHour(event: FixtureEvent): string {
  let format = HOUR_FORMATS.get(event.timezone);

  if (format === undefined) {
    format = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: event.timezone,
    });
    HOUR_FORMATS.set(event.timezone, format);
  }

  return format.format(new Date(event.start));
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
