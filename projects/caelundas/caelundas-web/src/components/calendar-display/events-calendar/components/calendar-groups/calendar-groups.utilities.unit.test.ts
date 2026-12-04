import { describe, expect, it } from "vitest";

import { ALL_TAGS_FIELD } from "../../../../calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";

import { isDefaultGrouping } from "./calendar-groups.utilities";

describe(isDefaultGrouping, () => {
  it("is the default for every tag root at its first level", () => {
    expect(isDefaultGrouping([{ field: ALL_TAGS_FIELD }])).toBe(true);
  });

  it("is not the default with a depth or no grouping", () => {
    expect(isDefaultGrouping([{ depth: 1, field: ALL_TAGS_FIELD }])).toBe(
      false,
    );
    expect(isDefaultGrouping([])).toBe(false);
  });
});
