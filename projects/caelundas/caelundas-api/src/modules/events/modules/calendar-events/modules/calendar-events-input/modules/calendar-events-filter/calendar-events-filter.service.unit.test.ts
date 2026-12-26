import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../../../../../testing/attributes/attribute-index";
import { EventFilterCombinator } from "../../../../../../../filtering/event-filter-combinator.entities";
import { FilterOperator } from "../../../../../../../filtering/event-filter-rule.entities";

import { CalendarEventsFilterService } from "./calendar-events-filter.service";

import type { AttributeSpec } from "../../../../../../../../../testing/attributes/attribute-index";

const ATTRIBUTES: AttributeSpec[] = [
  {
    children: [{ id: "mars", key: "body_mars", name: "Mars", rank: 1 }],
    flags: { isFilterable: false },
    id: "body",
    key: "body",
    name: "Body",
    rank: 1,
  },
];

describe(CalendarEventsFilterService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CalendarEventsFilterService);

    expect(instance).toBeInstanceOf(CalendarEventsFilterService);
  });

  it("translates rules and nested groups, whatever the attribute's isFilterable flag", async () => {
    expect.hasAssertions();

    const { instance: service } = await buildTestingModule(
      CalendarEventsFilterService,
    );
    const index = await createAttributeIndex(ATTRIBUTES);
    const rule = {
      field: "body",
      operator: FilterOperator.IS_ANY_OF,
      values: ["body_mars"],
    };

    expect(service.toFilterGroup(null, index)).toBeNull();
    expect(service.toFilterGroup([], index)).toBeNull();

    const nested = service.toFilterGroup(
      [rule, { combinator: EventFilterCombinator.OR, items: [rule] }],
      index,
    );

    expect(nested?.rules?.[0]?.path).toStrictEqual(["attribute:body"]);
    expect(nested?.groups?.[0]?.rules?.[0]?.path).toStrictEqual([
      "attribute:body",
    ]);
  });
});
