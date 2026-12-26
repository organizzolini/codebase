import { describe, expect, it } from "vitest";

import { toOverReason } from "./limited-row.utilities";

import type { QueryState } from "../../../../query-bar.types";

// 🔐 Private Constants

const EMPTY: QueryState = { display: [], layout: "table" };

const GROUPED: QueryState = { ...EMPTY, grouping: { levels: ["place"] } };

describe(toOverReason, () => {
  it("refuses only what passes the maximum and grows", () => {
    const filter = { maximum: 2, query: EMPTY, strip: "filter" as const };
    const group = { maximum: 0, query: GROUPED, strip: "group" as const };

    expect(toOverReason(filter, EMPTY, [3, 1])).toBe(
      "Filter limit reached: 2 parts.",
    );
    expect(toOverReason(filter, EMPTY, [3, 3])).toBeUndefined();
    expect(toOverReason(group, GROUPED, [0, 0])).toBeUndefined();
    expect(toOverReason({ ...group, query: EMPTY }, GROUPED, [0, 0])).toBe(
      "Grouping limit reached: levels 0.",
    );
  });
});
