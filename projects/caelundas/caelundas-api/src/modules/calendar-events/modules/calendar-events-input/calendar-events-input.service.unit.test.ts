import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createMeasuresService,
  createSeedCatalog,
} from "../../../../../testing/metrics/metric-catalog";
import {
  createTagIndex,
  TAGS_PROVIDERS,
} from "../../../../../testing/tags/tag-index";
import { SortDirection, SortKey } from "../../../events/events.entities";
import { FilteringReadService } from "../../../events/modules/filtering-read/filtering-read.service";
import { PaginationService } from "../../../events/modules/pagination/pagination.service";
import { SelectionService } from "../../../events/modules/selection/selection.service";
import { SortingOrderService } from "../../../events/modules/sorting/modules/sorting-order/sorting-order.service";
import { SortingService } from "../../../events/modules/sorting/sorting.service";
import { FilteringService } from "../../../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "../../../filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "../../../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../../../filtering/modules/event-filter-values/event-filter-values.service";
import { EventFilterCombinator } from "../../../filtering/modules/filterable/event-filter-combinator.entities";
import { FilterOperator } from "../../../filtering/modules/filterable/event-filter-rule.entities";
import { FilterableService } from "../../../filtering/modules/filterable/filterable.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { GroupableService } from "../../../grouping/modules/groupable/groupable.service";
import { GroupingLabelsService } from "../../../grouping/modules/grouping-labels/grouping-labels.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";
import { GroupingTreeService } from "../../../grouping/modules/grouping-tree/grouping-tree.service";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";

import { CalendarEventsInputService } from "./calendar-events-input.service";
import { CalendarEventsFilterService } from "./modules/calendar-events-filter/calendar-events-filter.service";

import type { TagSpec } from "../../../../../testing/tags/tag-index";
import type { Provider } from "@nestjs/common";

const TAGS: TagSpec[] = [
  {
    children: [
      {
        children: [
          { id: "mars", key: "body_planet_mars", name: "Mars", rank: 1 },
          { id: "venus", key: "body_planet_venus", name: "Venus", rank: 2 },
        ],
        id: "planet",
        key: "body_planet",
        name: "Planet",
        rank: 1,
      },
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
    FilterableService,
    FilteringService,
    FilteringReadService,
    GroupableService,
    GroupingLabelsService,
    GroupingPeriodsService,
    GroupingTreeService,
    GroupingService,
    PaginationService,
    SelectionService,
    SortingOrderService,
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
              operator: FilterOperator.HAS_ANY_OF,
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
                operator: FilterOperator.HAS_ANY_OF,
                values: ["body_planet_mars"],
              },
              {
                negated: true,
                operator: FilterOperator.HAS_ANY_OF,
                values: ["body_planet_venus"],
              },
            ],
            negated: true,
          },
          {
            combinator: EventFilterCombinator.AND,
            items: [
              {
                operator: FilterOperator.HAS_ANY_OF,
                values: ["body_planet_mars"],
              },
            ],
            negated: true,
          },
          {
            combinator: EventFilterCombinator.OR,
            items: [{ operator: FilterOperator.HAS_ANY_OF }],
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
                filterOperator: FilterOperator.HAS_ANY_OF,
                negated: true,
                path: [],
                values: ["body_planet_mars"],
              },
              {
                filterOperator: FilterOperator.HAS_ANY_OF,
                path: [],
                values: ["body_planet_venus"],
              },
            ],
          },
          {
            combinator: EventFilterCombinator.OR,
            groups: [],
            rules: [
              {
                filterOperator: FilterOperator.HAS_ANY_OF,
                negated: true,
                path: [],
                values: ["body_planet_mars"],
              },
            ],
          },
          {
            combinator: EventFilterCombinator.OR,
            groups: [],
            rules: [
              {
                filterOperator: FilterOperator.HAS_ANY_OF,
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
            operator: FilterOperator.HAS_ANY_OF,
            values: ["during_month_2026_03"],
          },
          {
            field: "body",
            operator: FilterOperator.IS_ANY_OF,
            values: ["body_planet_mars"],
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

    it("rejects tag:-prefixed field and tag-operator values, unknown fields, and blocked tag fields", async () => {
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
                operator: FilterOperator.HAS_ANY_OF,
                values: ["body_planet_mars"],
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
                operator: FilterOperator.HAS_ANY_OF,
                values: ["tag:body_planet_mars"],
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
                values: ["tag:body_planet_mars"],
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
                operator: FilterOperator.HAS_ANY_OF,
                values: ["body_planet_mars"],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/Unknown tag/u);

      expect(() =>
        service.parse(
          {
            filtering: [
              {
                field: "blocked",
                operator: FilterOperator.HAS_ANY_OF,
                values: ["body_planet_mars"],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/blocked.*isFilterable.*isGroupable/u);

      expect(() =>
        service.parse(
          {
            filtering: [
              {
                field: "blocked",
                operator: FilterOperator.HAS_ANY_OF,
                values: [],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/blocked.*isFilterable.*isGroupable/u);

      expect(() =>
        service.parse(
          {
            filtering: [
              {
                field: "structural",
                operator: FilterOperator.HAS_ANY_OF,
                values: ["structural_allowed", "body_planet_mars"],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/structural.*isFilterable.*isGroupable/u);

      expect(() =>
        service.parse(
          {
            filtering: [
              {
                field: "structural",
                operator: FilterOperator.HAS_ANY_OF,
                values: ["structural_blocked"],
              },
            ],
          },
          index,
          catalog,
        ),
      ).toThrow(/structural.*isFilterable.*isGroupable/u);

      const allowedAncestor = service.parse(
        {
          filtering: [
            {
              field: "structural",
              operator: FilterOperator.HAS_ANY_OF,
              values: ["structural_allowed"],
            },
          ],
        },
        index,
        catalog,
      );

      expect(allowedAncestor.filter).not.toBeNull();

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
              operator: FilterOperator.HAS_ANY_OF,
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
              operator: FilterOperator.HAS_ANY_OF,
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
        service.toGrouping([["body_planet_mars", "unknown_key"]], index),
      ).toThrow(/Unknown grouping entry/u);
      expect(() =>
        service.toGrouping([["body_planet"], ["blocked"]], index),
      ).toThrow(/isGroupable/u);
      expect(() => service.toGrouping([["tag:body"]], index)).toThrow(/tag:/u);
      expect(() =>
        service.toGrouping([["body_planet_mars", "tag:body"]], index),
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

    it("parses parent tags, leaf tags, time periods, time keys and multi-entry picks using only the first level", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);

      expect(
        service.toGrouping([["body_planet"], ["month"]], index),
      ).toStrictEqual([{ field: "tag:*", parent: "planet", tags: [] }]);
      expect(service.toGrouping([["body_planet_mars"]], index)).toStrictEqual([
        { field: "tag:*", tags: ["mars"] },
      ]);
      expect(service.toGrouping([["during_month"]], index)).toStrictEqual([
        { field: "during_month", tags: [] },
      ]);
      expect(service.toGrouping([["month_2026_03"]], index)).toStrictEqual([
        { field: "tag:*", tags: ["month_2026_03"] },
      ]);
      expect(
        service.toGrouping([["body_planet_mars", "body_planet_venus"]], index),
      ).toStrictEqual([{ field: "tag:*", tags: ["mars", "venus"] }]);
    });
  });

  describe("toSelection", () => {
    it("enforces exactly one field per item and validates columns, tags and metrics", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);
      const catalog = createSeedCatalog();

      expect(() =>
        service.toSelection(
          [{ column: "name", metric: "events" }],
          index,
          catalog,
        ),
      ).toThrow(/exactly one/u);
      expect(() => service.toSelection([{}], index, catalog)).toThrow(
        /exactly one/u,
      );
      expect(() =>
        service.toSelection([{ column: "bogus" }], index, catalog),
      ).toThrow(/column/u);
      expect(() =>
        service.toSelection([{ tag: "unknown_tag" }], index, catalog),
      ).toThrow(/Unknown tag/u);
      expect(() =>
        service.toSelection([{ tag: "tag:body" }], index, catalog),
      ).toThrow(/tag:/u);
      expect(() =>
        service.toSelection([{ tag: "no_select" }], index, catalog),
      ).toThrow(/isSelectable/u);
      expect(() =>
        service.toSelection([{ metric: "bogus" }], index, catalog),
      ).toThrow(/Unknown metric/u);
    });

    it("keeps eventSelection unconstrained when only metrics are selected", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);
      const catalog = createSeedCatalog();
      const parsed = service.toSelection(
        [{ metric: "events" }],
        index,
        catalog,
      );

      expect(parsed.columns).toStrictEqual([]);
      expect(parsed.tags).toStrictEqual([]);
      expect(parsed.eventSelection).toStrictEqual({
        columns: null,
        tagPaths: null,
      });
      expect(parsed.metrics.map((metric) => metric.slug)).toStrictEqual([
        "events",
      ]);
    });
  });

  describe("toSort", () => {
    it("allows catalog metrics when grouped and rejects them when ungrouped or unknown", async () => {
      expect.hasAssertions();

      const service = await create();
      const index = await createTagIndex(TAGS);
      const catalog = createSeedCatalog();

      const grouped = service.toSort(
        [
          {
            metric: "events",
            sortKey: SortKey.METRIC,
          },
          {
            metric: "name",
            sortDirection: SortDirection.ASC,
            sortKey: SortKey.METRIC,
          },
        ],
        { catalog, grouped: true, index },
      );

      expect(grouped.sortMetrics.map((metric) => metric.slug)).toStrictEqual([
        "events",
      ]);
      expect(grouped.eventLevels).toStrictEqual([
        { direction: "asc", key: "name", tag: undefined },
      ]);

      expect(() =>
        service.toSort([{ metric: "events", sortKey: SortKey.METRIC }], {
          catalog,
          grouped: false,
          index,
        }),
      ).toThrow(/reserved|only/u);

      expect(() =>
        service.toSort([{ metric: "bogus", sortKey: SortKey.METRIC }], {
          catalog,
          grouped: true,
          index,
        }),
      ).toThrow(/Unknown metric/u);

      expect(() =>
        service.toSort([{ sortKey: SortKey.TAG, tag: "no_sort" }], {
          catalog,
          grouped: false,
          index,
        }),
      ).toThrow(/isSortable/u);

      expect(() =>
        service.toSort([{ sortKey: SortKey.TAG, tag: "tag:body" }], {
          catalog,
          grouped: false,
          index,
        }),
      ).toThrow(/tag:/u);

      expect(() =>
        service.toSort([{ sortKey: SortKey.TAG, tag: "unknown_tag" }], {
          catalog,
          grouped: false,
          index,
        }),
      ).toThrow(/Unknown tag/u);

      const nonRootTagSort = service.toSort(
        [
          { sortKey: SortKey.TAG, tag: "body_planet" },
          { sortKey: SortKey.TAG, tag: "" },
        ],
        { catalog, grouped: true, index },
      );

      expect(nonRootTagSort.eventLevels).toStrictEqual([
        { direction: "asc", key: "tag", tag: "body_planet" },
        { direction: "asc", key: "order", tag: undefined },
      ]);

      const groupedDuration = service.toSort(
        [
          {
            metric: "duration",
            sortDirection: SortDirection.DESC,
            sortKey: SortKey.METRIC,
          },
        ],
        { catalog, grouped: true, index },
      );

      expect(
        groupedDuration.sortMetrics.map((metric) => metric.slug),
      ).toStrictEqual(["duration"]);
      expect(groupedDuration.groupLevels[0]).toMatchObject({
        direction: "desc",
        kind: "catalog-metric",
      });

      const ungroupedDuration = service.toSort(
        [
          {
            metric: "duration",
            sortDirection: SortDirection.DESC,
            sortKey: SortKey.METRIC,
          },
        ],
        { catalog, grouped: false, index },
      );

      expect(ungroupedDuration.sortMetrics).toStrictEqual([]);
      expect(ungroupedDuration.eventLevels).toStrictEqual([
        { direction: "desc", key: "duration", tag: undefined },
      ]);
    });
  });
});
