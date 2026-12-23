import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createMeasuresService,
  createSeedCatalog,
  seedMetrics,
} from "../../../../../../../testing/metrics/metric-catalog";
import {
  createTagIndex,
  TAGS_PROVIDERS,
} from "../../../../../../../testing/tags/tag-index";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { GroupingService } from "../../../grouping/grouping.service";
import { GroupingPeriodsService } from "../../../grouping/modules/grouping-periods/grouping-periods.service";

import { GroupOrderService } from "./group-order.service";

import type { GroupOrderOptions } from "./group-order.types";

const PROVIDERS = [
  ...TAGS_PROVIDERS,
  GroupingPeriodsService,
  GroupingService,
  { provide: MeasuresService, useValue: createMeasuresService() },
];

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
    catalog: createSeedCatalog(),
    columns: new Map(),
    group: { isSpanned: false, level: { field: "month", tags: [] } },
    index,
    levels: [],
    ...fields,
  });
}

/** A level over tags. */
const BY_PLANET = {
  isSpanned: false,
  level: { field: "tag:planet", tags: [] },
};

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

    const { order, relation } = await compile();

    expect(order).toBe("o.o0 asc nulls last, o.o1 asc nulls last, o.id");
    expect(relation).not.toContain("case substr(m.k, 2)");
    expect(relation).toContain("where m.k <> ''");
  });

  it("writes each tag's places, in tree order and by label, into the statement", async () => {
    expect.hasAssertions();

    const { relation } = await compile({ group: BY_PLANET });
    const own =
      /case substr\(m\.k, 2\) when 'planet_ten' then 1 when 'planet_two' then 2 /u;
    const [, ten, two] =
      /when 'planet_ten' then (\d+) when 'planet_two' then (\d+) else null end as word/u.exec(
        relation,
      ) ?? [""];

    // Ten ranks before two in the tree, and after it by label.
    expect(relation).toMatch(own);
    expect(Number(two)).toBeLessThan(Number(ten));
    // Joined to the measured groups, the places cost 10 MB of the query's cap.
    expect(relation).not.toContain("join");
  });

  it("reads a measured column as no events read, and a tag's place last", async () => {
    expect.hasAssertions();

    const { order, relation } = await compile({
      columns: new Map([["place:planet", "c3"]]),
      levels: ["count", "duration", "start", "end", "tag"].map((key) => ({
        kind: "standard",
        level: {
          direction: "desc",
          key: key as "count",
          ...(key === "tag" && { tag: "planet" }),
        },
      })),
    });

    for (const column of ["events", "minutes", "first_start", "first_end"]) {
      expect(relation).toContain(`coalesce(m.${column}, 0)`);
    }

    expect(relation).toContain("coalesce(m.c3, 9007199254740991)");
    expect(order).toContain("o.o4 desc nulls last, o.o5 asc nulls last");
  });

  it("skips a tag no event can be placed under", async () => {
    expect.hasAssertions();

    const { order } = await compile({
      levels: [
        {
          kind: "standard",
          level: { direction: "asc", key: "tag", tag: "planet" },
        },
      ],
    });

    expect(order).toBe("o.o0 asc nulls last, o.o1 asc nulls last, o.id");
  });

  it("computes a metric from its measures' columns, During groups from theirs", async () => {
    expect.hasAssertions();

    const [metric] = seedMetrics(createSeedCatalog(), "covered-duration");

    if (metric === undefined) {
      throw new Error("No metric");
    }

    const { relation } = await compile({
      columns: new Map([
        ["covered-duration", "c0"],
        ["period:covered-duration", "c1"],
      ]),
      group: { ...BY_PLANET, isSpanned: true },
      levels: [{ direction: "asc", kind: "catalog-metric", metric }],
    });

    expect(relation).toContain(
      "case when substr(m.k, 2, 7) = 'during_' then coalesce(m.c1, cast(0 as double precision)) else coalesce(m.c0, cast(0 as double precision)) end as o0",
    );
  });

  it("sorts labels by their words, then the numbers they show", async () => {
    expect.hasAssertions();

    const { order, relation } = await compile({
      levels: [{ kind: "standard", level: { direction: "desc", key: "name" } }],
    });

    expect(order).toContain(
      "o.o0 desc nulls last, o.o1 desc nulls last, o.o2 desc nulls last, o.o3 desc nulls last",
    );
    expect(relation).toContain("split_part(m.body, '_', 1)");
  });
});
