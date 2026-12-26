import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  ATTRIBUTES_PROVIDERS,
  createAttributeIndex,
} from "../../../../../../../testing/attributes/attribute-index";
import {
  createSeedCatalog,
  seedMetrics,
} from "../../../../../../../testing/metrics/metric-catalog";
import { GroupingService } from "../../../grouping/grouping.service";

import { GroupOrderService } from "./group-order.service";

import type { GroupOrderOptions } from "./group-order.types";

const PROVIDERS = [...ATTRIBUTES_PROVIDERS, GroupingService];

/** The order of groups by month, but for `fields`. */
async function compile(
  fields: Partial<GroupOrderOptions> = {},
): Promise<ReturnType<GroupOrderService["compile"]>> {
  const { instance } = await buildTestingModule(GroupOrderService, {
    providers: [...PROVIDERS],
  });
  const index = await createAttributeIndex([
    {
      children: [
        { id: "ten", key: "body-ten", name: "Harmonic 10", rank: 1 },
        { id: "two", key: "body-two", name: "Harmonic 2's", rank: 2 },
      ],
      id: "body",
      key: "body",
      name: "Body",
    },
  ]);

  return instance.compile({
    grouping: [{ attributes: [], field: "month" }],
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

/** A level over attributes. */
const BY_BODY = [{ attributes: ["ten", "two"], field: "attribute:body" }];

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
    expect(written(order)).not.toContain("case k0 when 'body");
    expect(order.labelled).toStrictEqual([]);
  });

  it("orders every level by its own order, the first level first", async () => {
    expect.hasAssertions();

    const order = await compile({
      grouping: [...BY_BODY, { attributes: [], field: "month" }],
    });

    expect(order.keys).toHaveLength(4);
    expect(order.keys[1]?.expression).toBe("k0");
    expect(order.keys[3]?.expression).toBe("k1");
  });

  it("writes each attribute's places, in tree order and by label, into the statement", async () => {
    expect.hasAssertions();

    const order = written(
      await compile({
        grouping: BY_BODY,
        sort: [{ direction: "asc", kind: "name" }],
      }),
    );
    const own = /case k0 when 'body-ten' then 1 when 'body-two' then 2 /u;
    const [, ten, two] =
      /when 'body-ten' then (\d+) when 'body-two' then (\d+) else null end, case when k0 = '' then \d+ else case split_part/u.exec(
        order,
      ) ?? [""];

    // Ten ranks before two in the tree, and after it by label.
    expect(order).toMatch(own);
    expect(Number(two)).toBeLessThan(Number(ten));
    // Joined to the measured groups, the places cost 10 MB of the query's cap.
    expect(order).not.toContain("join");
  });

  it("gives equal labels one place, and none to an attribute the tree lacks", async () => {
    expect.hasAssertions();

    const index = await createAttributeIndex([
      {
        children: [
          { id: "first", key: "body-first", name: "Same", rank: 1 },
          { id: "second", key: "body-second", name: "Same", rank: 2 },
        ],
        id: "body",
        key: "body",
        name: "Body",
      },
    ]);
    const order = written(
      await compile({
        grouping: [
          { attributes: ["first", "second", "gone"], field: "attribute:body" },
        ],
        index,
        sort: [{ direction: "asc", kind: "name" }],
      }),
    );

    expect(order).toMatch(
      /when 'body-first' then (\d+) when 'body-second' then \1 else/u,
    );
    expect(order).not.toContain("gone");
  });

  it("reads a measured column for a reserved key, and an attribute's place last", async () => {
    expect.hasAssertions();

    const order = await compile({
      places: new Map([["body", "place0"]]),
      sort: [
        ...(["count", "start", "end"] as const).map((kind) => ({
          direction: "desc" as const,
          kind,
        })),
        { attribute: "body", direction: "desc", kind: "attribute" },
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

  it("skips an attribute no event can be placed under", async () => {
    expect.hasAssertions();

    const order = await compile({
      sort: [{ attribute: "body", direction: "asc", kind: "attribute" }],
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
    expect(written(order)).toContain("split_part(body0, '-', 1)");
    expect(order.labelled).toStrictEqual([
      expect.stringContaining(" as body0"),
    ]);
  });
});
