import { HttpResponse } from "msw";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

import { COUNT_PAGE_SIZE } from "../../../src/components/calendar-frame/events-api.constants";
import {
  AttributesDocument,
  CalendarEventsDocument,
  MetricsDocument,
  SkyfieldDocument,
} from "../../../src/graphql/generated/operations";
import { caelundasApi, serveCaelundasApi } from "../../api/caelundas-api";
import {
  listMetricParts,
  readPreviousShare,
  toValues,
} from "../../metrics/calendar-metrics";
import { METRIC_CATALOG_FIXTURE } from "../../metrics/metric-catalog-fixture";
import {
  DERIVED_ATTRIBUTE_ROWS,
  ROOT_ROW,
  ROOT_SLUG,
} from "../calendar-builders";
import { FIXTURE_ATTRIBUTES, FIXTURE_EVENTS } from "../calendar-fixture";

import {
  answerCalendarEvents,
  filterCalendarFixtureEvents,
  isMetricName,
  listEventAttributes,
  toFlags,
} from "./calendar-events-api";
import { toMockCall, toMockRules } from "./calendar-request";
import { createBareSky } from "./calendar-sky";

import type {
  AttributesQuery,
  CalendarEventsQueryVariables,
  CalendarEventsResultFieldsFragment,
  SkyfieldInput,
  SkyfieldQuery,
} from "../../../src/graphql/generated/operations";
import type { FixtureAttribute, FixtureEvent } from "../calendar-fixture";
import type { CalendarApiAttributes } from "./calendar-events-api";
import type { MockCall, MockRule } from "./calendar-request";

/**
 * A test's mock API, its requests, and a failure switch.
 */
export interface CalendarApi {
  /**
   * Makes every read fail with the message, until `recover`.
   */
  fail: (message: string) => void;
  /**
   * Holds the next response of a kind until released; `requested` resolves on arrival.
   */
  hold: (kind: "eventPages" | "groupPages" | "totals") => {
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
    attributes: { filtering?: MockRule[] }[];
    calendarEvents: MockCall[];
    catalog: number;
    skyfield: SkyfieldInput[];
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
  attributes?: readonly FixtureAttribute[];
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
   * Builds the sky for each request; a bare sky
   * by default.
   */
  skyfield?: (input: SkyfieldInput) => SkyfieldQuery["skyfield"];
  /**
   * Fails only the sky's reads with this message, the calendar's reads
   * answering as usual.
   */
  skyfieldError?: string;
}

let served: CalendarApi | undefined;

/**
 * Whether a `calendarEvents` call counts a facet's groups by day or month, beside its page's read.
 */
export function isCalendarEventsCountCall(variables: MockCall): boolean {
  return variables.pagination?.size === COUNT_PAGE_SIZE;
}

/**
 * Whether a `calendarEvents` call is a dataset span/count probe (no filtering, no grouping, and `events`/`first-start`/`last-start`).
 */
export function isCalendarEventsDatasetCall(variables: MockCall): boolean {
  const metrics = readCalendarEventsMetrics(variables.selection);

  return (
    variables.filtering === undefined &&
    (!Array.isArray(variables.grouping) || variables.grouping.length === 0) &&
    metrics.includes("events") &&
    metrics.includes("first-start") &&
    metrics.includes("last-start")
  );
}

/**
 * Whether a `calendarEvents` call is a flat ungrouped event-page request (no grouping and no metrics).
 */
export function isCalendarEventsEventPageCall(variables: MockCall): boolean {
  return (
    (!Array.isArray(variables.grouping) || variables.grouping.length === 0) &&
    readCalendarEventsMetrics(variables.selection).length === 0
  );
}

/**
 * Whether a `calendarEvents` call is a grouped request.
 */
export function isCalendarEventsGroupCall(variables: MockCall): boolean {
  return (
    !isCalendarEventsCountCall(variables) &&
    Array.isArray(variables.grouping) &&
    variables.grouping.length > 0
  );
}

/**
 * Whether a `calendarEvents` call is an ungrouped metric-totals request.
 */
export function isCalendarEventsTotalsCall(variables: MockCall): boolean {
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
  filtering: MockCall["filtering"],
): string[] | undefined {
  const items = filtering ?? [];
  const rule = items.find(
    (item) => item.field === "date" && item.operator === "BETWEEN",
  );

  return rule?.values;
}

/**
 * Metric slugs requested in a `calendarEvents` call's `selection`, `total-duration` by its web name.
 */
export function readCalendarEventsMetrics(
  selection: MockCall["selection"],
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
  filtering: MockCall["filtering"],
): string[] {
  const items = filtering ?? [];

  return items
    .filter(
      (item) =>
        (item.field === undefined || item.field === "") &&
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
  const attributes = createAttributes(options.attributes ?? FIXTURE_ATTRIBUTES);
  const held: Record<
    "eventPages" | "groupPages" | "totals",
    { arrive: () => void; wait: Promise<void> }[]
  > = {
    eventPages: [],
    groupPages: [],
    totals: [],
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
      attributes: [],
      calendarEvents: [],
      catalog: 0,
      skyfield: [],
    },
    settle: settleGraphqlMockServer,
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
  const handleCalendarEvents = async (
    sent: CalendarEventsQueryVariables,
  ): Promise<Response> => {
    const variables = toMockCall(sent);

    api.requests.calendarEvents.push(variables);

    const hasGrouped = isCalendarEventsGroupCall(variables);
    const hasMetrics = isCalendarEventsTotalsCall(variables);
    const hasEventPage = isCalendarEventsEventPageCall(variables);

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
    const totalsGate = hasMetrics ? held.totals.shift() : undefined;

    eventGate?.arrive();
    groupGate?.arrive();
    totalsGate?.arrive();

    await eventGate?.wait;
    await groupGate?.wait;
    await totalsGate?.wait;

    if (api.requests.calendarEvents.length > 1 && (options.delay ?? 0) > 0) {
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
      return HttpResponse.json({
        data: {
          calendarEvents:
            options.groupsLikeMetrics === true &&
            (isCalendarEventsGroupCall(variables) ||
              isCalendarEventsTotalsCall(variables))
              ? answerMetricCalendarEvents(variables, options)
              : answerCalendarEvents(events, attributes, variables),
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      return HttpResponse.json({ errors: [{ message }] });
    }
  };

  serveCaelundasApi(
    caelundasApi.query(CalendarEventsDocument, async ({ variables }) =>
      handleCalendarEvents(variables),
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
    caelundasApi.query(AttributesDocument, async ({ variables }) => {
      const filtering = toMockRules(variables.filtering?.root);

      api.requests.attributes.push(filtering.length > 0 ? { filtering } : {});

      return answer(() => ({
        attributes: {
          attributes: countAttributes(
            filterCalendarFixtureEvents(
              events,
              attributes,
              toMockRules(variables.filtering?.root),
            ),
            attributes,
          ),
          timezone: events[0]?.timezone ?? "America/New_York",
        },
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
  );
  served = api;

  return api;
}

/**
 * The response to one request, of one `calendarEvents` read or of several sent together.
 */
export function toReadResponse(...reads: readonly unknown[]): Response {
  const answers = reads.map((read) => ({ data: { calendarEvents: read } }));

  return Response.json(answers.length === 1 ? answers[0] : answers);
}

/**
 * Answers one grouped or totals `calendarEvents` call over the synthetic metrics tree.
 */
function answerMetricCalendarEvents(
  variables: MockCall,
  options: CalendarApiOptions,
): CalendarEventsResultFieldsFragment {
  const filtering = variables.filtering ?? [];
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
        nodes: [{ facets: [], values }],
        pageInfo: { count: 1, page: 1, size },
        totalCount: 1,
      },
      timezone: "America/New_York",
    };
  }

  const openKeys = filtering
    .filter(
      (item) =>
        (item.field === undefined || item.field === "") &&
        item.operator === "IS_ANY_OF" &&
        item.negated !== true,
    )
    .flatMap((item) => item.values ?? []);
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
      facets: [{ key, label: part.label }],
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
 * Every field and value as the API's flat rows, counted over matched events.
 */
function countAttributes(
  counted: readonly FixtureEvent[],
  attributes: CalendarApiAttributes,
): AttributesQuery["attributes"]["attributes"] {
  const all = [...attributes.byId.values()];
  const rows: AttributesQuery["attributes"]["attributes"] = [];

  for (const field of all.filter((attribute) => attribute.parentId === null)) {
    rows.push(
      toAttributeRow(field, { order: rows.length + 4, slug: ROOT_SLUG }, null),
    );
  }

  for (const value of all.filter((attribute) => attribute.parentId !== null)) {
    const count = counted.filter((event) =>
      listEventAttributes(event, attributes).has(value.id),
    ).length;

    const order = all.indexOf(value);

    rows.push(
      toAttributeRow(value, { order, slug: String(value.parentId) }, count),
    );
  }

  return [ROOT_ROW, ...rows, ...DERIVED_ATTRIBUTE_ROWS];
}

/**
 * The attribute lookups, ranking each attribute by the order the fixture lists it in.
 */
function createAttributes(
  list: readonly FixtureAttribute[],
): CalendarApiAttributes {
  const byId = new Map(list.map((attribute) => [attribute.id, attribute]));
  const ids = [...byId.keys()];
  const place = (id: string): string =>
    String(ids.indexOf(id)).padStart(4, "0");

  return {
    byId,
    rank: (id) => `${place(byId.get(id)?.parentId ?? id)}_${place(id)}`,
  };
}

/** A bare sky. */
function drawBareSky(): SkyfieldQuery["skyfield"] {
  return { bodies: [], sky: createBareSky(0) };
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

/** One fixture attribute as an attribute row under `parent`. */
function toAttributeRow(
  attribute: FixtureAttribute,
  parent: Readonly<{ order: number; slug: string }>,
  count: null | number,
): AttributesQuery["attributes"]["attributes"][number] {
  const flags = toFlags(attribute);
  const isField = attribute.parentId === null;

  return {
    count,
    defaultFilter:
      attribute.defaultValues === undefined
        ? null
        : { operator: "IS", values: [...attribute.defaultValues] },
    groupingSteps: [],
    icon: attribute.icon ?? null,
    isDisabled: false,
    isFilterable: flags.isFilterable,
    isFilteringRequired: attribute.defaultValues !== undefined,
    isGroupable: flags.isGroupable,
    isGroupingDefault: flags.isDefaultGroup,
    isMultivalued: isField,
    isSelectable: flags.isSelectable,
    isSelectingDefault: false,
    isSortable: flags.isSortable,
    name: attribute.name,
    note: "",
    operators: isField && flags.isFilterable ? ["IS", "ALL_OF", "ANY"] : [],
    parents: [parent],
    section: attribute.section ?? null,
    slug: attribute.id,
    valueType: isField ? "CATEGORY" : null,
  };
}
