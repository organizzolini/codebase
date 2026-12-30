import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../../../testing/attributes/attribute-index";
import { createSeedCatalog } from "../../../../../../../testing/metrics/metric-catalog";
import { EventsBinder } from "../../../../../filtering/modules/events-binder/events-binder.entities";

import { MeasureSqlService } from "./measure-sql.service";

import type { AttributeSpec } from "../../../../../../../testing/attributes/attribute-index";
import type { CatalogMeasure } from "../../measures.types";
import type { MeasureSqlOptions } from "./measure-sql.types";

const TEMPORALITY: AttributeSpec = {
  children: [
    { id: "progressive", key: "temporality_progressive", name: "Progressive" },
    { id: "boundary", key: "temporality_boundary", name: "Boundary" },
  ],
  id: "temporality",
  name: "Temporality",
};

/** The select of every seeded measure, over the given attribute graph. */
async function compile(
  options: Partial<MeasureSqlOptions> = {},
  roots: readonly AttributeSpec[] = [TEMPORALITY],
): Promise<ReturnType<MeasureSqlService["compile"]>> {
  const { instance } = await buildTestingModule(MeasureSqlService);

  return instance.compile({
    attributes: [],
    binder: new EventsBinder(null),
    columns: [],
    index: await createAttributeIndex(roots),
    keys: ["k0"],
    measures: [...createSeedCatalog().measures.values()],
    places: new Map(),
    sorts: new Set(),
    spanLength: "0",
    zone: "'UTC'",
    ...options,
  });
}

/** The seeded measures `keeps` picks. */
function pick(keeps: (measure: CatalogMeasure) => boolean): CatalogMeasure[] {
  return [...createSeedCatalog().measures.values()].filter((measure) =>
    keeps(measure),
  );
}

describe(MeasureSqlService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MeasureSqlService);

    expect(instance).toBeInstanceOf(MeasureSqlService);
  });

  it("gives every measure a column of `measures`, a row a group", async () => {
    expect.hasAssertions();

    const { sql } = await compile();
    const slugs = [...createSeedCatalog().measures.keys()];

    expect(slugs.filter((slug) => !sql.includes(`as "${slug}"`))).toStrictEqual(
      [],
    );
    expect(sql).toContain("group by k0");
    expect(sql).toContain("using (k0)");
  });

  it("measures the whole set as one row with no keys", async () => {
    expect.hasAssertions();

    const { sql } = await compile({ keys: [] });

    expect(sql).not.toContain("group by");
    expect(sql).not.toContain("partition by");
    expect(sql).toContain("on true");
  });

  it("narrows progressive measures to the Progressive attribute", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MeasureSqlService);
    const binder = new EventsBinder(null);
    const progressive = instance.compileProgressive(
      await createAttributeIndex([TEMPORALITY]),
      binder,
    );
    const without = instance.compileProgressive(
      await createAttributeIndex([]),
      new EventsBinder(null),
    );

    expect(progressive).toBe(
      `coalesce((held_1."bits_0" & 1) <> 0, false) as progressive`,
    );
    expect(binder.joins("e.id")).toContain("held_1");
    expect(binder.parameters).toStrictEqual(["progressive"]);
    expect(without).toBe("false as progressive");
  });

  it("counts every column, attribute and place", async () => {
    expect.hasAssertions();

    const { carried, sql } = await compile({
      attributes: ["temporality", "nothing"],
      columns: ["name", "start", "end", "duration"],
      places: new Map([["body", "place0"]]),
    });

    expect(carried).toStrictEqual([
      "size",
      "distinct_name",
      "distinct_start",
      "distinct_end",
      "distinct_duration",
      "place0",
      "distinct_attribute0",
    ]);
    expect(sql).toContain(
      'cast(count(*) as double precision) as "distinct_name"',
    );
    expect(sql).toContain("min(e.place0)");
    // The distinct values of a counted field.
    expect(sql).toContain("l.attribute_id in ($1::text::uuid, $2::text::uuid)");
  });

  it("measures covered minutes through a window a measure", async () => {
    expect.hasAssertions();

    const covered = pick(({ slug }) => slug === "covered-duration");
    const { sql } = await compile({ measures: covered });

    expect(sql).toContain("max(t) over (partition by k0 order by f");
    expect(sql).not.toContain("e.progressive");
  });

  it("joins nothing when no measure needs a subquery", async () => {
    expect.hasAssertions();

    const { sql } = await compile({ measures: [] });

    expect(sql).not.toContain("join");
  });

  it("takes the median where a percentile names no argument", async () => {
    expect.hasAssertions();

    const measures = pick(
      ({ aggregate }) => aggregate === "progressive-percentile",
    ).map((measure) => ({ ...measure, argument: null }));
    const { sql } = await compile({ measures });

    expect(sql).toContain("percentile_cont(0.5)");
  });

  it("counts events where a measure names no reading", async () => {
    expect.hasAssertions();

    const measures = pick(
      ({ aggregate }) => aggregate === "count-distinct",
    ).map((measure) => ({ ...measure, read: null }));
    const { sql } = await compile({ measures });

    expect(sql).toContain("count(distinct case when isfinite(1) then 1 end)");
  });
});
