import { describe, expect, it } from "vitest";

import { SortOrder } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createMeasuresService,
  createSeedCatalog,
} from "../../../../../../../testing/metrics/metric-catalog";
import {
  createTagIndex,
  TAGS_PROVIDERS,
} from "../../../../../../../testing/tags/tag-index";
import { EventFilterCombinator } from "../../../../../filtering/event-filter-combinator.entities";
import { FilterOperator } from "../../../../../filtering/event-filter-rule.entities";
import { FilteringService } from "../../../../../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "../../../../../filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "../../../../../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../../../../../filtering/modules/event-filter-values/event-filter-values.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { PaginationService } from "../../../pagination/pagination.service";
import { SelectionService } from "../../../selection/selection.service";
import { SortingService } from "../../../sorting/sorting.service";

import { CalendarEventsInputService } from "./calendar-events-input.service";
import { CalendarEventsFilterService } from "./modules/calendar-events-filter/calendar-events-filter.service";

import type { TagSpec } from "../../../../../../../testing/tags/tag-index";
import type { Provider } from "@nestjs/common";

const TAGS: TagSpec[] = [
  {
    children: [
      { id: "venus", key: "body_venus", name: "Venus", rank: 2 },
      { id: "mars", key: "body_mars", name: "Mars", rank: 1 },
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
    key: "no_select",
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
    children: [{ id: "years", key: "duration_years", name: "Years", rank: 1 }],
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
    ...TAGS_PROVIDERS,
    CalendarEventsFilterService,
    EventFilterValuesService,
    EventFilterNumbersService,
    EventFilterTimeKeysService,
    EventFilterCalendarFieldsService,
    FilteringService,
    GroupingPeriodsService,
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

  it("reads Duration as a tag field in a filter and a grouping, not as the column", async () => {
    expect.hasAssertions();

    const service = await create();
    const index = await createTagIndex(TAGS);
    const parsed = service.parse(
      {
        filtering: [
          {
            field: "duration",
            operator: FilterOperator.IS_ANY_OF,
            values: ["duration_years"],
          },
        ],
        grouping: [["duration"]],
      },
      index,
      createSeedCatalog(),
    );

    expect(JSON.stringify(parsed.filter)).toContain("tag:duration");
    expect(parsed.grouping).toStrictEqual([
      { field: "tag:duration", tags: ["years"] },
    ]);
  });

  describe("toFilterGroup", () => {
    it("rejects items that mix rule and group fields or omit both", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);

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
      const index = await createTagIndex(TAGS);
      const group = service.toFilterGroup(
        [
          {
            combinator: EventFilterCombinator.OR,
            items: [
              {
                operator: FilterOperator.IS_ANY_OF,
                values: ["body_mars"],
              },
              {
                negated: true,
                operator: FilterOperator.IS_ANY_OF,
                values: ["body_venus"],
              },
            ],
            negated: true,
          },
          {
            combinator: EventFilterCombinator.AND,
            items: [
              {
                operator: FilterOperator.IS_ANY_OF,
                values: ["body_mars"],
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
                values: ["body_mars"],
              },
              {
                filterOperator: FilterOperator.IS_ANY_OF,
                path: [],
                values: ["body_venus"],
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
                values: ["body_mars"],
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

    it("adds tag: prefix for tag fields while keeping calendar and time fields bare", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);
      const group = service.toFilterGroup(
        [
          {
            field: "date",
            operator: FilterOperator.BETWEEN,
            values: ["2026-03-01", "2026-03-31"],
          },
          {
            field: "during_month",
            operator: FilterOperator.IS_ANY_OF,
            values: ["during_month_2026_03"],
          },
          {
            field: "body",
            operator: FilterOperator.IS_ANY_OF,
            values: ["body_mars"],
          },
        ],
        index,
      );

      expect(group?.rules?.map((rule) => rule.path)).toStrictEqual([
        ["date"],
        ["during_month"],
        ["tag:body"],
      ]);
    });

    it("rejects tag:-prefixed field and tag-operator values, and unknown fields", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);
      const catalog = createSeedCatalog();

      expect(() =>
        service.parse(
          {
            filtering: [
              {
                field: "tag:body",
                operator: FilterOperator.IS_ANY_OF,
                values: ["body_mars"],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/tag:/u);

      expect(() =>
        service.parse(
          {
            filtering: [
              {
                operator: FilterOperator.IS_ANY_OF,
                values: ["tag:body_mars"],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/tag:/u);

      expect(() =>
        service.parse(
          {
            filtering: [
              {
                field: "body",
                operator: FilterOperator.IS_ANY_OF,
                values: ["tag:body_mars"],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/tag:/u);

      expect(() =>
        service.parse(
          {
            filtering: [
              {
                field: "unknown_field",
                operator: FilterOperator.IS_ANY_OF,
                values: ["body_mars"],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/Unknown tag/u);

      const textRule = service.parse(
        {
          filtering: [
            {
              field: "text",
              operator: FilterOperator.CONTAINS,
              values: ["tag:literal"],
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
    it("separates SQL bounding dates from overlap dates for edge time keys vs date/during filters", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);
      const catalog = createSeedCatalog();

      const edgeParsed = service.parse(
        {
          filtering: [
            {
              operator: FilterOperator.IS_ANY_OF,
              values: ["end_day_2026_04_02"],
            },
          ],
        },
        index,
        catalog,
      );

      expect(edgeParsed.dates).toStrictEqual(["2026-04-02", "2026-04-02"]);
      expect(edgeParsed.overlapDates).toBeNull();

      const duringParsed = service.parse(
        {
          filtering: [
            {
              operator: FilterOperator.IS_ANY_OF,
              values: ["during_month_2026_03"],
            },
          ],
        },
        index,
        catalog,
      );

      expect(duringParsed.dates).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(duringParsed.overlapDates).toStrictEqual([
        "2026-03-01",
        "2026-03-31",
      ]);
    });
  });

  describe("toGrouping", () => {
    it("rejects empty levels, unknown entries, and blocked tags on later levels", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);

      expect(() => service.toGrouping([[]], index)).toThrow(/at least one/u);
      expect(() => service.toGrouping([["unknown_key"]], index)).toThrow(
        /Unknown grouping entry/u,
      );
      expect(() =>
        service.toGrouping([["body_mars", "unknown_key"]], index),
      ).toThrow(/Unknown grouping entry/u);
      expect(() => service.toGrouping([["body"], ["blocked"]], index)).toThrow(
        /isGroupable/u,
      );
      expect(() => service.toGrouping([["tag:body"]], index)).toThrow(/tag:/u);
      expect(() =>
        service.toGrouping([["body_mars", "tag:body"]], index),
      ).toThrow(/tag:/u);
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
      const index = await createTagIndex(TAGS);

      // A field gives a group per value.
      expect(service.toGrouping([["body"], ["month"]], index)).toStrictEqual([
        { field: "tag:body", tags: ["mars", "venus"] },
        { field: "month", tags: [] },
      ]);
      expect(service.toGrouping([["body_mars"]], index)).toStrictEqual([
        { field: "tag:mars", tags: ["mars"] },
      ]);
      expect(service.toGrouping([["during_month"]], index)).toStrictEqual([
        { field: "during_month", tags: [] },
      ]);
      expect(service.toGrouping([["month_2026_03"]], index)).toStrictEqual([
        { field: "tag:*", tags: ["month_2026_03"] },
      ]);
      expect(
        service.toGrouping([["body_mars", "body_venus"]], index),
      ).toStrictEqual([{ field: "tag:*", tags: ["mars", "venus"] }]);
    });
  });

  describe("toSelection", () => {
    it("reads each name as a column, else a tag, else a metric", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);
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
      expect(parsed.tags).toStrictEqual(["body"]);
      expect(parsed.metrics.map((metric) => metric.slug)).toStrictEqual([
        "events",
        "duration",
      ]);
    });

    it("rejects unknown, prefixed and unselectable names", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);
      const catalog = createSeedCatalog();
      const select = (name: string): unknown =>
        service.toSelection([name], index, catalog);

      expect(() => select("bogus")).toThrow(/Unknown selection "bogus"/u);
      expect(() => select("tag:body")).toThrow(/tag:/u);
      expect(() => select("no_select")).toThrow(/isSelectable/u);
    });

    it("keeps eventSelection unconstrained when only metrics are selected", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);
      const parsed = service.toSelection(
        ["events"],
        index,
        createSeedCatalog(),
      );

      expect(parsed.columns).toStrictEqual([]);
      expect(parsed.tags).toStrictEqual([]);
      expect(parsed.eventSelection).toStrictEqual({
        columns: null,
        tagPaths: null,
      });
    });

    it("refuses an ungrouped read of both events and metrics, sorting the whole set by any metric", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);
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
