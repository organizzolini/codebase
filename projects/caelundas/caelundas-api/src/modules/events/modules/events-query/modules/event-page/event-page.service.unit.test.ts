import { BadRequestException } from "@nestjs/common";
import { describe, expect, it } from "vitest";

import {
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
} from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  ATTRIBUTES_PROVIDERS,
  createAttributeIndex,
} from "../../../../../../../testing/attributes/attribute-index";
import { createMeasuresService } from "../../../../../../../testing/metrics/metric-catalog";
import { FilteringService } from "../../../../../filtering/filtering.service";
import { EventFilterMapService } from "../../../../../filtering/modules/event-filter-map/event-filter-map.service";
import { EventFilterTimeKeysService } from "../../../../../filtering/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterValuesService } from "../../../../../filtering/modules/event-filter-values/event-filter-values.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { SortingService } from "../../../sorting/sorting.service";

import { EventPageService } from "./event-page.service";

import type { EventsQuery } from "../../events-query.types";

const PROVIDERS = [
  ...ATTRIBUTES_PROVIDERS,
  SortingService,
  { provide: MeasuresService, useValue: createMeasuresService() },
  FilteringService,
  EventFilterMapService,
  EventFilterTimeKeysService,
  EventFilterValuesService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
];

const TEXT = {
  condition: { field: "text", operator: "contains", values: ["'; drop"] },
} as const;

/** The service under test, over the real filter compiler. */
async function create(): Promise<EventPageService> {
  const { instance } = await buildTestingModule(EventPageService, {
    providers: [...PROVIDERS],
  });

  return instance;
}

/** A read of the first page of every event, but for `fields`. */
async function query(fields: Partial<EventsQuery> = {}): Promise<EventsQuery> {
  return {
    attributes: [],
    catalog: { measures: new Map(), metrics: new Map() },
    columns: [],
    dates: null,
    filter: null,
    grouping: [],
    index: await createAttributeIndex([
      {
        children: [{ id: "mars", key: "body-mars", name: "Mars" }],
        id: "body",
        key: "body",
        name: "Body",
      },
    ]),
    metrics: [],
    page: { page: 1, size: 10 },
    paths: [[]],
    sort: [],
    spanDates: null,
    zone: "UTC",
    ...fields,
  };
}

describe(EventPageService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventPageService, {
      providers: [...PROVIDERS],
    });

    expect(instance).toBeInstanceOf(EventPageService);
  });

  it("orders events by the start, the name and the id, which no two share", async () => {
    expect.hasAssertions();

    const service = await create();
    const { sort, sql } = await service.compile(await query());

    expect(sort).toStrictEqual([`p."path"`, `p."position"`, `p."id"`]);
    expect(sql).toContain(
      `order by "key_1" asc nulls last, "key_2" asc nulls last, "id" asc nulls last`,
    );
    expect(sql).toContain(
      `e.id as "id", e.start as "key_1", e.name collate "C" as "key_2"`,
    );
    expect(sql).not.toContain("calendar_event_attributes");
  });

  it("orders by each sort facet first, an open-ended duration as infinite", async () => {
    expect.hasAssertions();

    const service = await create();
    const { sql } = await service.compile(
      await query({
        sort: [
          { direction: "desc", kind: "name" },
          { direction: "asc", kind: "duration" },
          { direction: "desc", kind: "end" },
          { direction: "asc", kind: "start" },
          { direction: "asc", kind: "count" },
        ],
      }),
    );

    expect(sql).toContain(
      `order by "key_1" desc nulls last, "key_2" asc nulls last, "key_3" desc nulls last, "key_4" asc nulls last,`,
    );
    expect(sql).toContain(`'infinity'::double precision) as "key_2"`);
    expect(sql).toContain(`e."end" as "key_3"`);
  });

  it("places each event once for an attribute sort, one with no value first when descending", async () => {
    expect.hasAssertions();

    const service = await create();
    const attribute = {
      attribute: "body",
      direction: "desc",
      kind: "attribute",
    } as const;
    const { sql } = await service.compile(
      await query({
        dates: ["2026-03-01", "2026-03-31"],
        sort: [attribute, attribute],
      }),
    );

    expect(sql.split(`as "number_0"`)).toHaveLength(2);
    expect(sql).toContain(
      `coalesce(held_1."number_0", ${Number.MAX_SAFE_INTEGER})`,
    );
    // The links of the days alone, so other years' files are skipped.
    expect(sql).toContain("from events e join calendar_event_attributes l");
  });

  it("reads every event's links for an attribute sort over no days", async () => {
    expect.hasAssertions();

    const service = await create();
    const { sql } = await service.compile(
      await query({
        sort: [{ attribute: "body", direction: "asc", kind: "attribute" }],
      }),
    );

    expect(sql).toContain("number_0");
    expect(sql).toContain("from calendar_event_attributes as");
  });

  it("leaves out a sort by a value, which places no event", async () => {
    expect.hasAssertions();

    const service = await create();
    const { sql } = await service.compile(
      await query({
        sort: [{ attribute: "body-mars", direction: "asc", kind: "attribute" }],
      }),
    );

    expect(sql).not.toContain("number_0");
  });

  it("keeps the days a plain condition ahead of the filter, and binds every value", async () => {
    expect.hasAssertions();

    const service = await create();
    const { parameters, sql } = await service.compile(
      await query({ dates: ["2026-03-01", "2026-03-31"], filter: TEXT }),
    );

    expect(sql).toContain(
      "from calendar_events e where e.end_local_day >= cast('2026-03-01' as date) and e.start_local_day <= cast('2026-03-31' as date))",
    );
    expect(parameters).toContain("'; drop");
    expect(sql).not.toContain("drop");
  });

  it("reads a page past the last as the last", async () => {
    expect.hasAssertions();

    const service = await create();
    const { parameters, sql } = await service.compile(
      await query({ page: { page: 3, size: 5 } }),
    );

    expect(sql).toContain(
      `offset cast(least($2::text::bigint, floor(greatest((select count(*) from "kept") - 1, 0) / $1::text::bigint) * $1::text::bigint) as bigint)`,
    );
    expect(parameters).toStrictEqual([5, 10]);
  });

  it.each([
    ["the builder cannot read", { field: "text", operator: "is" }],
    ["on a sort field", { field: "sorted-name", operator: "contains" }],
  ] as const)("refuses a filter %s", async (_name, condition) => {
    expect.hasAssertions();

    const service = await create();

    await expect(
      service.compile(
        await query({ filter: { condition: { ...condition, values: ["a"] } } }),
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
