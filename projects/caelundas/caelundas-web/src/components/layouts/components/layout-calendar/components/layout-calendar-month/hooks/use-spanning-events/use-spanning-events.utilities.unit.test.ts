import { describe, expect, it } from "vitest";

import { toSpanningFilter } from "./use-spanning-events.utilities";

import type { EventFilterGroupInput } from "../../../../../../../../graphql/generated/operations";

const WEEKS = [["2026-03-01", "2026-03-04", "2026-03-07"]];
const SPANNING: EventFilterGroupInput = {
  combinator: "OR",
  groups: [
    {
      combinator: "AND",
      rules: ["2026-03-01", "2026-03-07"].map((day) => ({
        filterOperator: "BETWEEN",
        path: ["date"],
        values: [day, day],
      })),
    },
  ],
};

describe(toSpanningFilter, () => {
  it("asks for events that overlap both ends of a week", () => {
    expect(toSpanningFilter(null, WEEKS)).toStrictEqual({
      combinator: "AND",
      groups: [SPANNING],
    });
  });

  it("adds the weeks to a filter every event must meet", () => {
    const nested: EventFilterGroupInput = { combinator: "OR", rules: [] };

    expect(
      toSpanningFilter({ combinator: "AND", groups: [nested] }, WEEKS),
    ).toStrictEqual({ combinator: "AND", groups: [nested, SPANNING] });
    expect(toSpanningFilter({ combinator: "AND" }, WEEKS)).toStrictEqual({
      combinator: "AND",
      groups: [SPANNING],
    });
  });

  it("nests a filter that any event may meet beside the weeks", () => {
    const either: EventFilterGroupInput = { combinator: "OR", rules: [] };

    expect(toSpanningFilter(either, WEEKS)).toStrictEqual({
      combinator: "AND",
      groups: [either, SPANNING],
    });
  });
});
