import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createSeedCatalog } from "../../../../../../../testing/metrics/metric-catalog";
import { createTagIndex } from "../../../../../../../testing/tags/tag-index";

import { MeasureSqlService } from "./measure-sql.service";

import type { TagSpec } from "../../../../../../../testing/tags/tag-index";
import type { CatalogMeasure } from "../../measures.types";
import type { MeasureSqlOptions } from "./measure-sql.types";

const TEMPORALITY: TagSpec = {
  children: [
    { id: "progressive", key: "temporality_progressive", name: "Progressive" },
    { id: "boundary", key: "temporality_boundary", name: "Boundary" },
  ],
  id: "temporality",
  name: "Temporality",
};

/** The select of every seeded measure, over the given tag graph. */
async function compile(
  options: Partial<MeasureSqlOptions> = {},
  roots: readonly TagSpec[] = [TEMPORALITY],
): Promise<ReturnType<MeasureSqlService["compile"]>> {
  const { instance } = await buildTestingModule(MeasureSqlService);

  return instance.compile({
    columns: [],
    index: await createTagIndex(roots),
    isSpanned: false,
    keys: ["k0"],
    links: "calendar_event_attributes",
    measures: [...createSeedCatalog().measures.values()],
    places: new Map(),
    sorts: new Set(),
    spanLength: "0",
    tags: [],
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

  it("narrows progressive measures to the Progressive tag", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MeasureSqlService);
    const progressive = instance.compileProgressive(
      await createTagIndex([TEMPORALITY]),
      "calendar_event_attributes",
    );
    const without = instance.compileProgressive(
      await createTagIndex([]),
      "calendar_event_attributes",
    );

    expect(progressive).toContain(
      "l.attribute_id = cast('progressive' as uuid)",
    );
    expect(progressive).not.toContain("boundary");
    expect(without).toContain("where false) as progressive");
  });

  it("counts every column, tag and place", async () => {
    expect.hasAssertions();

    const { carried, sql } = await compile({
      columns: ["name", "start", "end", "duration"],
      places: new Map([["body", "place0"]]),
      tags: ["temporality", "nothing"],
    });

    expect(carried).toStrictEqual([
      "size",
      "distinct_name",
      "distinct_start",
      "distinct_end",
      "distinct_duration",
      "place0",
      "distinct_tag0",
    ]);
    expect(sql).toContain(
      'cast(count(*) as double precision) as "distinct_name"',
    );
    expect(sql).toContain("min(e.place0)");
    // The distinct values of a counted field, numbered.
    expect(sql).toContain(
      "(values (cast('boundary' as uuid), 0), (cast('progressive' as uuid), 1)) as p(attribute_id, path)",
    );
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

  it("measures a During group over its own period", async () => {
    expect.hasAssertions();

    const measures = pick(({ slug }) =>
      ["covered-duration", "duration"].includes(slug),
    );
    const spanned = await compile({ isSpanned: true, measures });
    const plain = await compile({ measures });

    expect(spanned.sql).toContain(
      "case when max(cast(e.during as integer)) = 1 then",
    );
    expect(spanned.sql).toContain(
      "case when e.during then greatest(e.f, e.ss) else e.f end as f",
    );
    expect(plain.sql).not.toContain("during");
  });
});
