import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createSeedCatalog,
  seedMetrics,
} from "../../../../../../../testing/metrics/metric-catalog";
import {
  createTagIndex,
  TAGS_PROVIDERS,
} from "../../../../../../../testing/tags/tag-index";
import { GroupingService } from "../../../grouping/grouping.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";

import { GroupOrderService } from "./group-order.service";

import type { GroupOrderOptions } from "./group-order.types";

const PROVIDERS = [...TAGS_PROVIDERS, GroupingPeriodsService, GroupingService];

/** The order of groups by month, but for `fields`. */
async function compile(
  fields: Partial<GroupOrderOptions> = {},
): Promise<ReturnType<GroupOrderService["compile"]>> {
  const { instance } = await buildTestingModule(GroupOrderService, {
    providers: [...PROVIDERS],
  });
  const index = await createTagIndex([
    {
      children: [
        { id: "ten", key: "planet_ten", name: "Harmonic 10", rank: 1 },
        { id: "two", key: "planet_two", name: "Harmonic 2's", rank: 2 },
      ],
      id: "planet",
      key: "planet",
      name: "Planet",
    },
  ]);

  return instance.compile({
    grouping: [{ field: "month", tags: [] }],
    index,
    places: new Map(),
    sort: [],
    ...fields,
  });
}

/** The keys' expressions, one a line. */
function written({ keys }: ReturnType<GroupOrderService["compile"]>): string {
  return keys.map(({ expression }) => expression).join("\n");
}

/** A level over tags. */
const BY_PLANET = [{ field: "tag:planet", tags: [] }];

describe(GroupOrderService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupOrderService, {
      providers: [...PROVIDERS],
    });

    expect(instance).toBeInstanceOf(GroupOrderService);
  });

  it("orders by a group's own order, then its key, with no sort", async () => {
    expect.hasAssertions();

    const order = await compile();

    expect(order.keys.map(({ direction }) => direction)).toStrictEqual([
      "asc",
      "asc",
    ]);
    expect(order.keys.at(-1)?.expression).toBe("k0");
    expect(written(order)).not.toContain("case k0 when 'planet");
    expect(order.labelled).toStrictEqual([]);
  });

  it("orders every level by its own order, the first level first", async () => {
    expect.hasAssertions();

    const order = await compile({
      grouping: [...BY_PLANET, { field: "month", tags: [] }],
    });

    expect(order.keys).toHaveLength(4);
    expect(order.keys[1]?.expression).toBe("k0");
    expect(order.keys[3]?.expression).toBe("k1");
  });

  it("writes each tag's places, in tree order and by label, into the statement", async () => {
    expect.hasAssertions();

    const order = written(
      await compile({
        grouping: BY_PLANET,
        sort: [{ direction: "asc", kind: "name" }],
      }),
    );
    const own = /case k0 when 'planet_ten' then 1 when 'planet_two' then 2 /u;
    const [, ten, two] =
      /when 'planet_ten' then (\d+) when 'planet_two' then (\d+) else null end, case when k0 = '' then \d+ else case split_part/u.exec(
        order,
      ) ?? [""];

    // Ten ranks before two in the tree, and after it by label.
    expect(order).toMatch(own);
    expect(Number(two)).toBeLessThan(Number(ten));
    // Joined to the measured groups, the places cost 10 MB of the query's cap.
    expect(order).not.toContain("join");
  });

  it("reads a measured column for a reserved key, and a tag's place last", async () => {
    expect.hasAssertions();

    const order = await compile({
      places: new Map([["planet", "place0"]]),
      sort: [
        ...(["count", "start", "end"] as const).map((kind) => ({
          direction: "desc" as const,
          kind,
        })),
        { direction: "desc", kind: "tag", tag: "planet" },
      ],
    });

    expect(order.keys.slice(0, 4)).toStrictEqual(
      [
        "size",
        "first_start",
        "first_end",
        "coalesce(place0, 9007199254740991)",
      ].map((expression) => ({ direction: "desc", expression })),
    );
  });

  it("skips a tag no event can be placed under", async () => {
    expect.hasAssertions();

    const order = await compile({
      sort: [{ direction: "asc", kind: "tag", tag: "planet" }],
    });

    expect(order.keys).toHaveLength(2);
  });

  it("orders by a metric's column", async () => {
    expect.hasAssertions();

    const [metric] = seedMetrics(createSeedCatalog(), "covered-duration");

    if (metric === undefined) {
      throw new Error("No metric");
    }

    const order = await compile({
      sort: [{ direction: "asc", kind: "metric", metric }],
    });

    expect(order.keys[0]?.expression).toBe('"covered-duration"');
  });

  it("sorts labels by their words, then the numbers they show", async () => {
    expect.hasAssertions();

    const order = await compile({
      sort: [{ direction: "desc", kind: "name" }],
    });

    expect(
      order.keys.filter(({ direction }) => direction === "desc"),
    ).toHaveLength(4);
    expect(written(order)).toContain("split_part(body0, '_', 1)");
    expect(order.labelled).toStrictEqual([
      expect.stringContaining(" as body0"),
    ]);
  });
});
