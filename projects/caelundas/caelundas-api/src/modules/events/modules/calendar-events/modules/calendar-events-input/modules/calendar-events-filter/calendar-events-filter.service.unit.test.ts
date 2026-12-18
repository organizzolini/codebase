import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTagIndex } from "../../../../../../../../../testing/tags/tag-index";
import { EventFilterCombinator } from "../../../../../../../filtering/modules/filterable/event-filter-combinator.entities";
import { FilterOperator } from "../../../../../../../filtering/modules/filterable/event-filter-rule.entities";
import { GroupingPeriodsService } from "../../../../../../../grouping/modules/grouping-periods/grouping-periods.service";

import { CalendarEventsFilterService } from "./calendar-events-filter.service";

import type { TagSpec } from "../../../../../../../../../testing/tags/tag-index";

const TAGS: TagSpec[] = [
  {
    children: [{ id: "mars", key: "body_mars", name: "Mars", rank: 1 }],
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
    children: [
      { id: "allowed-child", key: "struct_allowed", name: "Allowed", rank: 1 },
    ],
    flags: { isFilterable: false, isGroupable: false },
    id: "struct",
    key: "struct",
    name: "Struct",
    rank: 3,
  },
];

describe(CalendarEventsFilterService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarEventsFilterService, {
      providers: [GroupingPeriodsService],
    });

    expect(instance).toBeInstanceOf(CalendarEventsFilterService);
  });

  it("validates structural ancestor rules, unknown values, numeric operators, and nested groups", async () => {
    expect.hasAssertions();

    const { instance: service } = await buildTestingModule(
      CalendarEventsFilterService,
      { providers: [GroupingPeriodsService] },
    );
    const index = await createTagIndex(TAGS);

    expect(service.toFilterGroup(null, index)).toBeNull();
    expect(service.toFilterGroup([], index)).toBeNull();

    expect(() =>
      service.toFilterGroup(
        [
          {
            field: "struct",
            operator: FilterOperator.HAS_ANY_OF,
            values: ["unknown_child"],
          },
        ],
        index,
      ),
    ).toThrow(/struct.*isFilterable.*isGroupable/u);

    expect(() =>
      service.toFilterGroup(
        [
          {
            field: "struct",
            operator: FilterOperator.EQ,
            values: ["struct_allowed"],
          },
        ],
        index,
      ),
    ).toThrow(/struct.*isFilterable.*isGroupable/u);

    const nested = service.toFilterGroup(
      [
        {
          field: "body",
          operator: FilterOperator.IS_ANY_OF,
          values: ["body_mars"],
        },
        {
          combinator: EventFilterCombinator.OR,
          items: [
            {
              field: "struct",
              operator: FilterOperator.HAS_ANY_OF,
              values: ["struct_allowed"],
            },
          ],
        },
      ],
      index,
    );

    expect(nested?.rules?.[0]?.path).toStrictEqual(["tag:body"]);
    expect(nested?.groups?.[0]?.rules?.[0]?.path).toStrictEqual(["tag:struct"]);
  });
});
