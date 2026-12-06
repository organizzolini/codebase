import { describe, expect, it } from "vitest";

import { pickEmptiness, toError } from "./use-calendar-pages.utilities";

import type { FollowingPages } from "../../../../../components/calendar/events-calendar/components/calendar-loader/calendar-loader.types";

const PERIOD = {
  end: new Date("2026-03-13T00:00:00.000Z"),
  start: new Date("2026-03-12T00:00:00.000Z"),
};
const FOLLOWING: FollowingPages = {
  count: 2,
  next: 2,
  query: {
    days: ["2026-03-12", "2026-03-12"],
    page: { flat: true, number: 1, size: 3 },
  },
  settle: { dataset: null, filtered: false, visible: PERIOD },
};

describe("the pages' helpers", () => {
  it("picks the notice read for these pages, else the load's own", () => {
    const settled = {
      emptiness: { kind: "match" as const },
      following: FOLLOWING,
    };

    expect(
      pickEmptiness(settled, { emptiness: null, following: FOLLOWING }),
    ).toStrictEqual({
      kind: "match",
    });
    expect(
      pickEmptiness(null, {
        emptiness: { kind: "filter" },
        following: FOLLOWING,
      }),
    ).toStrictEqual({ kind: "filter" });
    expect(
      pickEmptiness(settled, {
        emptiness: { kind: "filter" },
        following: null,
      }),
    ).toStrictEqual({ kind: "filter" });
    expect(
      pickEmptiness(settled, {
        emptiness: null,
        following: { ...FOLLOWING },
      }),
    ).toBeNull();
  });

  it("reads a thrown value as an error", () => {
    expect(toError("down").message).toBe("down");
    expect(toError(new Error("up")).message).toBe("up");
  });
});
