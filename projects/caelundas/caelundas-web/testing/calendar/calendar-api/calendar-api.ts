import { HttpResponse } from "msw";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

import {
  CALENDAR_EVENTS_CACHE,
  CONSTANTS_CACHE,
  COUNT_PAGE_SIZE,
  FACETS_CACHE,
  PENDING_CALENDAR_BATCH,
} from "../../../src/components/calendar-frame/events-api.constants";
import {
  CalendarEventsDocument,
  MetricsDocument,
  SkyfieldDocument,
  TagsDocument,
} from "../../../src/graphql/generated/operations";
import { caelundasApi } from "../../api/caelundas-api";
import { serveGraphqlApi } from "../../api/graphql-api";
import {
  listMetricParts,
  readPreviousShare,
  toValues,
} from "../../metrics/calendar-metrics";
import { METRIC_CATALOG_FIXTURE } from "../../metrics/metric-catalog-fixture";
import { DERIVED_FACETS } from "../calendar-builders";
import { FIXTURE_EVENTS, FIXTURE_TAGS } from "../calendar-fixture";

import {
  answerCalendarEvents,
  extractCalendarEventsCalls,
  filterCalendarFixtureEvents,
  isMetricName,
} from "./calendar-events-api";

import type {
  CalendarEventsQueryVariables,
  CalendarEventsResultFieldsFragment,
  SkyfieldInput,
  SkyfieldQuery,
  TagsQuery,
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
    skyfield: SkyfieldInput[];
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
  names: string[];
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
 * Whether a `calendarEvents` call counts a level's groups by day or through a span, beside its page's read.
 */
export function isCalendarEventsCountCall(
  variables: CalendarEventsQueryVariables,
): boolean {
  return variables.pagination?.size === COUNT_PAGE_SIZE;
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
  return (
    !isCalendarEventsCountCall(variables) &&
    Array.isArray(variables.grouping) &&
    variables.grouping.length > 0
  );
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
 * Metric slugs requested in a `calendarEvents` call's `selection`, `total-duration` by its web name.
 */
export function readCalendarEventsMetrics(
  selection: CalendarEventsQueryVariables["selection"],
): string[] {
  return (
    [selection ?? []]
      .flat()
      // `duration` alone is the column; the metric is asked as `total-duration`.
      .filter((name) => name !== "duration" && isMetricName(name))
      .map((name) => (name === "total-duration" ? "duration" : name))
  );
}

/**
 * The open-group filter keys (`IS_ANY_OF` without a field) a `calendarEvents` call carries.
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
        item.operator === "IS_ANY_OF" &&
        item.negated !== true,
    )
    .flatMap((item) => item.values ?? []);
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
      skyfield: [],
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

    const eventGate = hasEventPage ? held.eventPages.shift() : undefined;
    const groupGate = hasGrouped ? held.groupPages.shift() : undefined;

    eventGate?.arrive();
    groupGate?.arrive();

    await (eventGate !== undefined &&
    groupGate !== undefined &&
    hasGrouped &&
    options.groupPagesError !== undefined
      ? groupGate.wait
      : Promise.all([eventGate?.wait, groupGate?.wait]));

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
    caelundasApi.query(MetricsDocument, async () => {
      api.requests.catalog += 1;

      if (options.catalogError !== undefined) {
        return HttpResponse.json({
          errors: [{ message: options.catalogError }],
        });
      }

      return answer(() => ({ metrics: METRIC_CATALOG_FIXTURE }));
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
): CalendarEventsResultFieldsFragment {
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
  const size = variables.pagination?.size ?? 100;
  const metricSlugs = metrics.length > 0 ? metrics : ["events"];

  if (!Array.isArray(variables.grouping) || variables.grouping.length === 0) {
    const values = toAnswerValues(
      isPrevious
        ? toValues(metricSlugs, { compare: true, share: 10 }).map((item) => ({
            metric: item.metric,
            value: item.previous,
          }))
        : toValues(metricSlugs, { compare: false, share: 10 }),
    );

    return {
      eventPage: null,
      groupPage: {
        nodes: [{ levels: [], values }],
        pageInfo: { count: 1, page: 1, size },
        totalCount: 1,
      },
      timezone: "America/New_York",
    };
  }

  const openKeys = filtering
    .filter(
      (item) =>
        (item.field === undefined ||
          item.field === null ||
          item.field === "") &&
        item.operator === "IS_ANY_OF" &&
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
        pageInfo: { count: 1, page: 1, size },
        totalCount: 0,
      },
      timezone: "America/New_York",
    };
  }

  let current = listMetricParts(options.emptyGroups, options.compareOnlyGroups);

  for (const key of openKeys) {
    const match = current.find((part) => part.id.split(":").at(-1) === key);

    current = match?.parts ?? [];
  }

  const nodes: NonNullable<
    CalendarEventsResultFieldsFragment["groupPage"]
  >["nodes"] = [];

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
              value: item.previous,
            }),
          )
        : toValues(metricSlugs, { compare: false, share: previousShare })
      : toValues(metricSlugs, { compare: false, share: part.share });

    nodes.push({
      levels: [{ key, label: part.label }],
      values: toAnswerValues(values),
    });
  }

  const count = Math.max(1, Math.ceil(nodes.length / size));
  const page = Math.min(variables.pagination?.page ?? 1, count);
  const from = (page - 1) * size;

  return {
    eventPage: null,
    groupPage: {
      nodes: nodes.slice(from, from + size),
      pageInfo: { count, page, size },
      totalCount: nodes.length,
    },
    timezone: "America/New_York",
  };
}

/**
 * The tags every root offers beneath it, counted over already-matched events.
 */
function countFacets(
  counted: readonly FixtureEvent[],
  tree: Tree,
  roots: readonly FixtureTag[],
): TagsQuery["tags"] {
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
          count: counted.filter((event) =>
            listEventTags(event, tree).has(tag.id),
          ).length,
          depth: appearance.depth,
          icon: null,
          id: tag.id,
          parents: tree
            .appearances(tag.id)
            .filter((other) => other.parentId !== appearance.parentId)
            .map((other) => other.names.at(-2) ?? ""),
          ...toFlags(tag),
          name: tag.name,
          names: appearance.names.slice(1),
          note: null,
          path: appearance.path.slice(toSlug(root.name).length + 1),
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
      ? [
          {
            depth: 0,
            names: [name],
            parentId: null,
            path: toSlug(name),
            rootId: id,
          },
        ]
      : parents
          .flatMap((parent) =>
            appearances(parent).map((above) => ({
              depth: above.depth + 1,
              names: [...above.names, name],
              parentId: parent,
              path: `${above.path}_${toSlug(name)}`,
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
 * Metric values as the API answers them, `duration` by the name it is asked as.
 */
function toAnswerValues(
  values: readonly { metric: string; value: null | number }[],
): { field: string; value: null | number }[] {
  return values.map(({ metric, value }) => ({
    field: metric === "duration" ? "total-duration" : metric,
    value,
  }));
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

/**
 * A tag's name as the slug its path holds.
 */
function toSlug(name: string): string {
  return name.toLowerCase().replaceAll(/[^a-z0-9]+/gu, "-");
}
