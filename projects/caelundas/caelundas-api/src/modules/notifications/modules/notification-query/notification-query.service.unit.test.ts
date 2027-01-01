import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { CalendarEvent } from "@codebase/caelundas-db";
import { ConditionOperator } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../testing/attributes/attribute-index";
import { AttributesService } from "../../../attributes/attributes.service";
import { EventsService } from "../../../events/events.service";
import { CalendarEventsInputService } from "../../../events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service";
import { EventsQueryService } from "../../../events/modules/events-query/events-query.service";
import { FilteringService } from "../../../filtering/filtering.service";
import { EventsBinder } from "../../../filtering/modules/events-binder/events-binder.entities";

import { NotificationQueryService } from "./notification-query.service";

import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { EventsStatement } from "../../../events/modules/events-query/events-query.types";
import type { DateRange } from "../../../filtering/filtering.types";
import type { FilterNodeInput, GraphQLData } from "@codebase/interface";

const condition = (
  field: string,
  operator: ConditionOperator,
  ...values: string[]
): GraphQLData<FilterNodeInput> => ({ condition: { field, operator, values } });

/** A link whose filter holds these rules, as the site writes it. */
const toLink = (rules: readonly object[]): string =>
  `?${new URLSearchParams({ filtering: JSON.stringify({ rules }) }).toString()}`;

const LINK = toLink([{ field: "body", operator: "IS", values: ["body-mars"] }]);
const LINKED = {
  root: { and: [condition("body", ConditionOperator.IS, "body-mars")] },
};
const FILTERING = { root: { and: [] } };
const WINDOW = {
  from: new Date("2027-03-10T15:23:00.000Z"),
  to: new Date("2027-03-10T15:24:00.000Z"),
};
const INSTANT = new Date("2027-03-10T15:24:00.000Z");

/** Builds the service over a filter's days and a statement's rows. */
async function build(
  dates: DateRange | null,
  rows: object[] = [],
): Promise<{
  compileFiltering: ReturnType<
    typeof vi.fn<EventsQueryService["compileFiltering"]>
  >;
  exists: ReturnType<typeof vi.fn<(options: object) => Promise<boolean>>>;
  index: AttributeIndex;
  query: ReturnType<
    typeof vi.fn<(statement: EventsStatement) => Promise<object[]>>
  >;
  readDates: ReturnType<typeof vi.fn<FilteringService["readDates"]>>;
  readFiltering: ReturnType<
    typeof vi.fn<CalendarEventsInputService["readFiltering"]>
  >;
  service: NotificationQueryService;
}> {
  const compileFiltering = vi
    .fn<EventsQueryService["compileFiltering"]>()
    .mockImplementation(async (_query, binder) => {
      await Promise.resolve();
      binder.bind("mars", "text");

      return "filtering as (select 1)";
    });
  const exists = vi
    .fn<(options: object) => Promise<boolean>>()
    .mockResolvedValue(true);
  const index = await createAttributeIndex([]);
  const query = vi
    .fn<(statement: EventsStatement) => Promise<object[]>>()
    .mockResolvedValue(rows);
  const readDates = vi
    .fn<FilteringService["readDates"]>()
    .mockReturnValue({ dates, spanDates: dates });
  const readFiltering = vi
    .fn<CalendarEventsInputService["readFiltering"]>()
    .mockReturnValue({ dates, filter: null });
  const { instance: service } = await buildTestingModule(
    NotificationQueryService,
    {
      providers: [
        {
          provide: AttributesService,
          useValue: {
            index: vi.fn<AttributesService["index"]>().mockResolvedValue(index),
          },
        },
        {
          provide: CalendarEventsInputService,
          useValue: {
            readFiltering,
          },
        },
        {
          provide: getRepositoryToken(CalendarEvent),
          useValue: { exists },
        },
        { provide: EventsQueryService, useValue: { compileFiltering } },
        { provide: EventsService, useValue: { query } },
        {
          provide: FilteringService,
          useValue: { readDates },
        },
      ],
    },
  );

  return {
    compileFiltering,
    exists,
    index,
    query,
    readDates,
    readFiltering,
    service,
  };
}

describe(NotificationQueryService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NotificationQueryService, {
      providers: [
        { provide: AttributesService, useValue: {} },
        { provide: CalendarEventsInputService, useValue: {} },
        { provide: getRepositoryToken(CalendarEvent), useValue: {} },
        { provide: EventsQueryService, useValue: {} },
        { provide: EventsService, useValue: {} },
        { provide: FilteringService, useValue: {} },
      ],
    });

    expect(instance).toBeInstanceOf(NotificationQueryService);
  });

  it("reads the edges asked for, over the window's days", async () => {
    expect.hasAssertions();

    const row = { instant: INSTANT, moment: "start", name: "Mars in Virgo" };
    const { compileFiltering, index, query, service } = await build(null, [
      { ...row, id: "1" },
    ]);

    await expect(
      service.findMoments({ filtering: FILTERING, moments: ["start"] }, WINDOW),
    ).resolves.toStrictEqual([row]);
    expect(compileFiltering).toHaveBeenCalledWith(
      { filter: null, index },
      expect.any(EventsBinder),
    );

    const [statement] = query.mock.calls[0] ?? [];

    expect(statement?.parameters).toStrictEqual(["mars"]);
    expect(statement?.sql).toContain("'start' as moment");
    expect(statement?.sql).not.toContain("'end' as moment");
  });

  it("reads no moment when none is asked for", async () => {
    expect.hasAssertions();

    const asked = { filtering: FILTERING, moments: [] };
    const { query, service } = await build(null);

    await expect(service.findMoments(asked, WINDOW)).resolves.toStrictEqual([]);
    expect(query).not.toHaveBeenCalled();

    // Counted all the same, which refuses a filter that cannot be read.
    await expect(service.count(asked, WINDOW)).resolves.toBe(0);
    expect(query.mock.calls[0]?.[0].sql).toContain("and false");
  });

  it("reads the events going on at an instant", async () => {
    expect.hasAssertions();

    const event = { name: "Mars in Virgo", since: INSTANT, until: WINDOW.to };
    const { query, service } = await build(null, [{ ...event, id: "1" }]);

    await expect(
      service.findOngoing({ filtering: FILTERING }, WINDOW.to),
    ).resolves.toStrictEqual([event]);
    expect(query.mock.calls[0]?.[0].sql).toContain(
      `e.start <= due.until and e."end" > due.until`,
    );
  });

  it("counts the minutes, none for no answer", async () => {
    expect.hasAssertions();

    const asked = { filtering: FILTERING, moments: ["start", "end"] as const };
    const counted = await build(null, [{ count: "12" }]);
    const empty = await build(null);

    await expect(counted.service.count(asked, WINDOW)).resolves.toBe(12);
    await expect(empty.service.count(asked, WINDOW)).resolves.toBe(0);
  });

  it.each([[["2027-03-11", "2027-03-31"]], [["2027-03-01", "2027-03-09"]]] as [
    DateRange,
  ][])("reads nothing outside the days %j", async (dates) => {
    expect.hasAssertions();

    const { query, service } = await build(dates);

    await expect(
      service.findMoments({ filtering: FILTERING, moments: ["start"] }, WINDOW),
    ).resolves.toStrictEqual([]);
    expect(query).not.toHaveBeenCalled();
  });

  it("asks cheaply whether any event has an edge in the window", async () => {
    expect.hasAssertions();

    const { exists, service } = await build(null);

    await expect(service.hasMoments(WINDOW)).resolves.toBe(true);
    expect(exists).toHaveBeenCalledExactlyOnceWith({
      where: [
        { start: expect.anything() as unknown },
        { end: expect.anything() as unknown },
      ],
    });
  });

  it.each([
    [null, { firstDay: null, lastDay: null }],
    [["2027-03-01", "9999-12-31"], { firstDay: "2027-03-01", lastDay: null }],
    [["0001-01-01", "2027-03-31"], { firstDay: null, lastDay: "2027-03-31" }],
  ] as [DateRange | null, object][])(
    "reads the days %j, an open end as none",
    async (dates, range) => {
      expect.hasAssertions();

      const { service } = await build(dates);

      expect(service.readLink(LINK)).toStrictEqual({
        filtering: LINKED,
        ...range,
      });
    },
  );

  it("reads a link's alternatives and exceptions", async () => {
    const rules = [
      { either: "a", field: "body", operator: "IS", values: ["body-mars"] },
      { either: "a", field: "sign", operator: "ANY", values: [] },
      { field: "aspect", negated: true, operator: "IS", values: ["trine"] },
    ];
    const { readDates, service } = await build(null);
    const { filtering } = service.readLink(toLink(rules));

    expect(filtering).toStrictEqual({
      root: {
        and: [
          {
            or: [
              condition("body", ConditionOperator.IS, "body-mars"),
              condition("sign", ConditionOperator.ANY),
            ],
          },
          { not: condition("aspect", ConditionOperator.IS, "trine") },
        ],
      },
    });
    expect(readDates).toHaveBeenCalledExactlyOnceWith(filtering.root);
  });

  it("refuses a link with no filter besides its days", async () => {
    const { service } = await build(null);

    expect(() => service.readLink("?layout=table")).toThrow(
      "no filter besides its dates",
    );
  });

  it("checks a link's names against the attributes", async () => {
    expect.hasAssertions();

    const { index, readFiltering, service } = await build(null);

    await expect(service.checkLink(LINK)).resolves.toStrictEqual(
      service.readLink(LINK),
    );
    expect(readFiltering).toHaveBeenCalledExactlyOnceWith(LINKED, index);

    readFiltering.mockImplementation(() => {
      throw new Error("unknown name");
    });

    await expect(service.checkLink(LINK)).rejects.toThrow("unknown name");
  });
});
