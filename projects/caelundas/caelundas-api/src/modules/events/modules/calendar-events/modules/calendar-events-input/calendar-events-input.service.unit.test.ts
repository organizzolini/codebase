import { describe, expect, it } from "vitest";

import { SortOrder } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  ATTRIBUTES_PROVIDERS,
  createAttributeIndex,
} from "../../../../../../../testing/attributes/attribute-index";
import {
  createMeasuresService,
  createSeedCatalog,
} from "../../../../../../../testing/metrics/metric-catalog";
import { EventFilterCombinator } from "../../../../../filtering/event-filter-combinator.entities";
import { FilterOperator } from "../../../../../filtering/event-filter-rule.entities";
import { FilteringService } from "../../../../../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "../../../../../filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "../../../../../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../../../../../filtering/modules/event-filter-values/event-filter-values.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";

import { CalendarEventsInputService } from "./calendar-events-input.service";
import { CalendarEventsFilterService } from "./modules/calendar-events-filter/calendar-events-filter.service";

import type { AttributeSpec } from "../../../../../../../testing/attributes/attribute-index";
import type { Provider } from "@nestjs/common";

const ATTRIBUTES: AttributeSpec[] = [
  {
    children: [
      { id: "venus", key: "body-venus", name: "Venus", rank: 2 },
      { id: "mars", key: "body-mars", name: "Mars", rank: 1 },
    ],
    id: "body",
    key: "body",
    name: "Body",
    rank: 1,
  },
  {
    flags: { isFilterable: false, isGroupable: false },
    id: "blocked",
    key: "blocked",
    name: "Blocked",
    rank: 2,
  },
  {
    flags: { isSelectable: false },
    id: "no-select",
    key: "no-select",
    name: "NoSelect",
    rank: 3,
  },
  {
    flags: { isSortable: false },
    id: "no-sort",
    key: "no_sort",
    name: "NoSort",
    rank: 4,
  },
  {
    children: [
      {
        id: "struct-allowed",
        key: "structural_allowed",
        name: "Allowed",
        rank: 1,
      },
      {
        flags: { isFilterable: false, isGroupable: false },
        id: "struct-blocked",
        key: "structural_blocked",
        name: "BlockedChild",
        rank: 2,
      },
    ],
    flags: { isFilterable: false, isGroupable: false },
    id: "structural",
    key: "structural",
    name: "Structural",
    rank: 5,
  },
  {
    children: [{ id: "years", key: "duration-years", name: "Years", rank: 1 }],
    id: "duration",
    key: "duration",
    name: "Duration",
    rank: 6,
  },
];

/** Builds CalendarEventsInputService with its real parsing dependencies. */
async function create(): Promise<CalendarEventsInputService> {
  const { instance } = await buildTestingModule(CalendarEventsInputService, {
    providers: providers(),
  });

  return instance;
}

/** Providers wiring CalendarEventsInputService with its real parsing dependencies. */
function providers(): Provider[] {
  return [
    ...ATTRIBUTES_PROVIDERS,
    CalendarEventsFilterService,
    EventFilterValuesService,
    EventFilterNumbersService,
    EventFilterTimeKeysService,
    EventFilterCalendarFieldsService,
    FilteringService,
    GroupingService,
    PaginationService,
    SelectionService,
    SortingService,
    { provide: MeasuresService, useValue: createMeasuresService() },
  ];
}

describe(CalendarEventsInputService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarEventsInputService, {
      providers: providers(),
    });

    expect(instance).toBeInstanceOf(CalendarEventsInputService);
  });

  it("reads Duration as an attribute field in a filter and a grouping, not as the column", async () => {
    expect.hasAssertions();

    const service = await create();
    const index = await createAttributeIndex(ATTRIBUTES);
    const parsed = service.parse(
      {
        filtering: [
          {
            field: "duration",
            operator: FilterOperator.IS_ANY_OF,
            values: ["duration-years"],
          },
        ],
        grouping: [["duration"]],
      },
      index,
      createSeedCatalog(),
    );

    expect(JSON.stringify(parsed.filter)).toContain("attribute:duration");
    expect(parsed.grouping).toStrictEqual([
      { attributes: ["years"], field: "attribute:duration" },
    ]);
  });

  describe("toFilterGroup", () => {
    it("rejects items that mix rule and group fields or omit both", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);

      expect(() =>
        service.toFilterGroup(
          [
            {
              combinator: EventFilterCombinator.AND,
              operator: FilterOperator.IS_ANY_OF,
            },
          ],
          index,
        ),
      ).toThrow(/either a rule or a group/u);

      expect(() => service.toFilterGroup([{}], index)).toThrow(
        /operator.*combinator/u,
      );
      expect(() => service.toFilterGroup([{ field: "date" }], index)).toThrow(
        /requires an operator/u,
      );
      expect(() => service.toFilterGroup([{ items: [] }], index)).toThrow(
        /requires a combinator/u,
      );
    });

    it("applies De Morgan negation when a nested filter group is negated", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const group = service.toFilterGroup(
        [
          {
            combinator: EventFilterCombinator.OR,
            items: [
              {
                operator: FilterOperator.IS_ANY_OF,
                values: ["body-mars"],
              },
              {
                negated: true,
                operator: FilterOperator.IS_ANY_OF,
                values: ["body-venus"],
              },
            ],
            negated: true,
          },
          {
            combinator: EventFilterCombinator.AND,
            items: [
              {
                operator: FilterOperator.IS_ANY_OF,
                values: ["body-mars"],
              },
            ],
            negated: true,
          },
          {
            combinator: EventFilterCombinator.OR,
            items: [{ operator: FilterOperator.IS_ANY_OF }],
          },
          {
            combinator: EventFilterCombinator.AND,
          },
        ],
        index,
      );

      expect(group).toStrictEqual({
        combinator: EventFilterCombinator.AND,
        groups: [
          {
            combinator: EventFilterCombinator.AND,
            groups: [],
            rules: [
              {
                filterOperator: FilterOperator.IS_ANY_OF,
                negated: true,
                path: [],
                values: ["body-mars"],
              },
              {
                filterOperator: FilterOperator.IS_ANY_OF,
                path: [],
                values: ["body-venus"],
              },
            ],
          },
          {
            combinator: EventFilterCombinator.OR,
            groups: [],
            rules: [
              {
                filterOperator: FilterOperator.IS_ANY_OF,
                negated: true,
                path: [],
                values: ["body-mars"],
              },
            ],
          },
          {
            combinator: EventFilterCombinator.OR,
            groups: [],
            rules: [
              {
                filterOperator: FilterOperator.IS_ANY_OF,
                path: [],
                values: [],
              },
            ],
          },
          {
            combinator: EventFilterCombinator.AND,
            groups: [],
            rules: [],
          },
        ],
        rules: [],
      });
    });

    it("adds attribute: prefix for attribute fields while keeping calendar and time fields bare", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const group = service.toFilterGroup(
        [
          {
            field: "date",
            operator: FilterOperator.BETWEEN,
            values: ["2026-03-01", "2026-03-31"],
          },
          {
            field: "end-decade",
            operator: FilterOperator.IS_ANY_OF,
            values: ["end-decade-2020"],
          },
          {
            field: "body",
            operator: FilterOperator.IS_ANY_OF,
            values: ["body-mars"],
          },
        ],
        index,
      );

      expect(group?.rules?.map((rule) => rule.path)).toStrictEqual([
        ["date"],
        ["end-decade"],
        ["attribute:body"],
      ]);
    });

    it("rejects attribute:-prefixed field and attribute-operator values, and unknown fields", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const catalog = createSeedCatalog();

      expect(() =>
        service.parse(
          {
            filtering: [
              {
                field: "attribute:body",
                operator: FilterOperator.IS_ANY_OF,
                values: ["body-mars"],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/attribute:/u);

      expect(() =>
        service.parse(
          {
            filtering: [
              {
                operator: FilterOperator.IS_ANY_OF,
                values: ["attribute:body-mars"],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/attribute:/u);

      expect(() =>
        service.parse(
          {
            filtering: [
              {
                field: "body",
                operator: FilterOperator.IS_ANY_OF,
                values: ["attribute:body-mars"],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/attribute:/u);

      expect(() =>
        service.parse(
          {
            filtering: [
              {
                field: "unknown_field",
                operator: FilterOperator.IS_ANY_OF,
                values: ["body-mars"],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/Unknown attribute/u);

      const textRule = service.parse(
        {
          filtering: [
            {
              field: "text",
              operator: FilterOperator.CONTAINS,
              values: ["attribute:literal"],
            },
          ],
        },
        index,
        catalog,
      );

      expect(textRule.filter).not.toBeNull();
    });
  });

  describe("parse", () => {
    it("measures over the date rule's days, though a time key bounds the read", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const catalog = createSeedCatalog();

      const edgeParsed = service.parse(
        {
          filtering: [
            {
              operator: FilterOperator.IS_ANY_OF,
              values: ["end-day-2026-04-02"],
            },
          ],
        },
        index,
        catalog,
      );

      expect(edgeParsed.dates).toStrictEqual(["2026-04-02", "2026-04-02"]);
      expect(edgeParsed.spanDates).toBeNull();
    });
  });

  describe("toGrouping", () => {
    it("rejects empty levels, unknown entries, and blocked attributes on later levels", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);

      expect(() => service.toGrouping([[]], index)).toThrow(/at least one/u);
      expect(() => service.toGrouping([["unknown_key"]], index)).toThrow(
        /Unknown grouping entry/u,
      );
      expect(() =>
        service.toGrouping([["body-mars", "unknown_key"]], index),
      ).toThrow(/Unknown grouping entry/u);
      expect(() => service.toGrouping([["body"], ["blocked"]], index)).toThrow(
        /isGroupable/u,
      );
      expect(() => service.toGrouping([["attribute:body"]], index)).toThrow(
        /attribute:/u,
      );
      expect(() =>
        service.toGrouping([["body-mars", "attribute:body"]], index),
      ).toThrow(/attribute:/u);
      expect(() =>
        service.toGrouping(
          Array.from({ length: 17 }, () => ["month"]),
          index,
        ),
      ).toThrow(/at most 16 levels/u);
      expect(() =>
        service.toGrouping([Array.from({ length: 257 }, () => "month")], index),
      ).toThrow(/at most 256 entries/u);
    });

    it("parses fields, values, time periods, time keys and multi-entry picks one for each level", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);

      // A field gives a group per value.
      expect(service.toGrouping([["body"], ["month"]], index)).toStrictEqual([
        { attributes: ["mars", "venus"], field: "attribute:body" },
        { attributes: [], field: "month" },
      ]);
      expect(service.toGrouping([["body-mars"]], index)).toStrictEqual([
        { attributes: ["mars"], field: "attribute:mars" },
      ]);
      expect(service.toGrouping([["end-century"]], index)).toStrictEqual([
        { attributes: [], field: "end-century" },
      ]);
      expect(service.toGrouping([["month-2026-03"]], index)).toStrictEqual([
        { attributes: ["month-2026-03"], field: "attribute:*" },
      ]);
      expect(
        service.toGrouping([["body-mars", "body-venus"]], index),
      ).toStrictEqual([
        { attributes: ["mars", "venus"], field: "attribute:*" },
      ]);
    });
  });

  describe("toSelection", () => {
    it("reads each name as a column, else an attribute, else a metric", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const parsed = service.toSelection(
        ["events", "duration", "body", "total-duration", "events"],
        index,
        createSeedCatalog(),
      );

      expect(parsed.names).toStrictEqual([
        "events",
        "duration",
        "body",
        "total-duration",
      ]);
      expect(parsed.columns).toStrictEqual(["duration"]);
      expect(parsed.attributes).toStrictEqual(["body"]);
      expect(parsed.metrics.map((metric) => metric.slug)).toStrictEqual([
        "events",
        "duration",
      ]);
    });

    it("rejects unknown, prefixed and unselectable names", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const catalog = createSeedCatalog();
      const select = (name: string): unknown =>
        service.toSelection([name], index, catalog);

      expect(() => select("bogus")).toThrow(/Unknown selection "bogus"/u);
      expect(() => select("attribute:body")).toThrow(/attribute:/u);
      expect(() => select("no-select")).toThrow(/isSelectable/u);
    });

    it("keeps eventSelection unconstrained when only metrics are selected", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const parsed = service.toSelection(
        ["events"],
        index,
        createSeedCatalog(),
      );

      expect(parsed.columns).toStrictEqual([]);
      expect(parsed.attributes).toStrictEqual([]);
      expect(parsed.eventSelection).toStrictEqual({
        attributePaths: null,
        columns: null,
      });
    });

    it("refuses an ungrouped read of both events and metrics, sorting the whole set by any metric", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createAttributeIndex(ATTRIBUTES);
      const catalog = createSeedCatalog();
      const sorting = [{ field: "events", order: SortOrder.ASCENDING }];

      expect(() =>
        service.parse({ selection: ["name", "events"] }, index, catalog),
      ).toThrow(/not both/u);
      expect(() =>
        service.parse({ selection: ["events"], sorting }, index, catalog),
      ).not.toThrow();
      expect(() => service.parse({ sorting }, index, catalog)).toThrow(
        /Ungrouped/u,
      );
    });
  });
});
