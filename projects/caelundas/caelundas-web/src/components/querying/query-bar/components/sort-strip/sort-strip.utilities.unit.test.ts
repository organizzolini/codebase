import { describe, expect, it } from "vitest";

import { toSortLevelInputs } from "./sort-strip.utilities";

describe(toSortLevelInputs, () => {
  it("writes nothing for no levels", () => {
    expect(toSortLevelInputs([])).toStrictEqual([]);
  });

  it("writes the tag order as a tag sort with no tag, and a tag as its own", () => {
    expect(
      toSortLevelInputs([
        { sortDirection: "DESC", sortKey: "ORDER", tag: "tag:sign" },
        { sortKey: "TAG", tag: "tag:sign" },
      ]),
    ).toStrictEqual([
      { metric: null, sortDirection: "DESC", sortKey: "TAG", tag: null },
      { metric: null, sortDirection: null, sortKey: "TAG", tag: "tag:sign" },
    ]);
  });

  it("writes the name, count, duration, start and end as the metric of that slug", () => {
    expect(
      toSortLevelInputs(
        (["NAME", "COUNT", "DURATION", "START", "END"] as const).map(
          (sortKey) => ({ metric: "events", sortDirection: "ASC", sortKey }),
        ),
      ),
    ).toStrictEqual(
      ["name", "count", "duration", "start", "end"].map((metric) => ({
        metric,
        sortDirection: "ASC",
        sortKey: "METRIC",
        tag: null,
      })),
    );
  });

  it("writes a metric sort by its own slug", () => {
    expect(
      toSortLevelInputs([{ metric: "events", sortKey: "METRIC" }]),
    ).toStrictEqual([
      { metric: "events", sortDirection: null, sortKey: "METRIC", tag: null },
    ]);
    expect(toSortLevelInputs([{ sortKey: "METRIC" }])[0]?.metric).toBeNull();
  });
});
