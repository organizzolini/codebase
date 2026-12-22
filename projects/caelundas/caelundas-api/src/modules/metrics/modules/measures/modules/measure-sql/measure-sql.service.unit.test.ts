import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createSeedCatalog } from "../../../../../../../testing/metrics/metric-catalog";
import { createTagIndex } from "../../../../../../../testing/tags/tag-index";

import { MeasureSqlService } from "./measure-sql.service";

import type { TagSpec } from "../../../../../../../testing/tags/tag-index";
import type { MeasureSqlOptions } from "./measure-sql.types";

const TEMPORALITY: TagSpec = {
  children: [
    {
      children: [{ id: "exact", name: "Exact" }],
      id: "progressive",
      name: "Progressive",
    },
  ],
  id: "temporality",
  name: "Temporality",
};

/** The CTEs of every seeded measure, over the given tag graph. */
async function compile(
  options: Partial<MeasureSqlOptions> = {},
  roots: readonly TagSpec[] = [TEMPORALITY],
): Promise<ReturnType<MeasureSqlService["compile"]> & { sql: string }> {
  const { instance } = await buildTestingModule(MeasureSqlService);
  const relations = instance.compile({
    columns: [],
    index: await createTagIndex(roots),
    measures: [...createSeedCatalog().measures.values()],
    places: new Map(),
    spans: [],
    tags: [],
    ...options,
  });

  return { ...relations, sql: relations.clauses.join(", ") };
}

describe(MeasureSqlService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MeasureSqlService);

    expect(instance).toBeInstanceOf(MeasureSqlService);
  });

  it("gives every measure a column of `measured`", async () => {
    expect.hasAssertions();

    const { columns, sql, values } = await compile();
    const slugs = [...createSeedCatalog().measures.keys()];

    expect(slugs.filter((slug) => !columns.has(slug))).toStrictEqual([]);

    for (const column of columns.values()) {
      expect(values).toContain(column);
      expect(sql).toContain(column);
    }
  });

  it("narrows progressive measures to the Progressive tag and those beneath", async () => {
    expect.hasAssertions();

    const { sql } = await compile();

    expect(sql).toContain(
      "l.tag_id = cast('progressive' as uuid) or l.tag_id = cast('exact' as uuid)",
    );

    const without = await compile({}, []);

    expect(without.sql).toContain("where (false)");
  });

  it("counts every column, tag and distinct measure in one grouping", async () => {
    expect.hasAssertions();

    const { columns, sql } = await compile({
      columns: ["name", "start", "end", "duration"],
      places: new Map([["planet", "p0"]]),
      tags: ["temporality", "nothing"],
    });

    expect(columns.has("column:name")).toBe(true);
    expect(columns.has("tag:temporality")).toBe(true);
    expect(columns.has("tag:nothing")).toBe(false);
    expect(columns.has("place:planet")).toBe(true);
    expect(sql.split("group by u.k, u.slot, u.x")).toHaveLength(2);
    expect(sql).toContain("min(e.p0)");
  });

  it("measures covered minutes through one window", async () => {
    expect.hasAssertions();

    const { sql } = await compile();

    expect(sql.split(" over (partition by s.k, s.slot")).toHaveLength(2);
    expect(sql).toContain("where e.progressive or not c.progressive");

    const measures = [...createSeedCatalog().measures.values()].filter(
      ({ slug }) => slug === "covered-duration",
    );
    const plain = await compile({ measures });

    expect(plain.sql).not.toContain("e.progressive");
  });

  it("joins nothing to counted values when no measure needs any", async () => {
    expect.hasAssertions();

    const { sql } = await compile({ measures: [] });

    expect(sql).not.toContain("pivoted");
  });

  it("takes the median where a percentile names no argument", async () => {
    expect.hasAssertions();

    const measures = [...createSeedCatalog().measures.values()]
      .filter(({ aggregate }) => aggregate === "progressive-percentile")
      .map((measure) => ({ ...measure, argument: null }));
    const { sql } = await compile({ measures });

    expect(sql).toContain("percentile_cont(0.5)");
  });

  it("counts events where a measure names no reading", async () => {
    expect.hasAssertions();

    const measures = [...createSeedCatalog().measures.values()]
      .filter(({ aggregate }) => aggregate === "count-distinct")
      .map((measure) => ({ ...measure, read: null }));
    const { sql } = await compile({ measures });

    expect(sql).toContain("extract(epoch from 1) / 86400");
  });

  it("counts each span in the plain grouping, once for one asked twice", async () => {
    expect.hasAssertions();

    const week = { first: "2026-03-08", last: "2026-03-14" };
    const day = { first: "2026-03-08", last: "2026-03-08" };
    const { columns, sql } = await compile({ spans: [week, day, week] });
    const without = await compile();

    expect(columns.has("span:2026-03-08:2026-03-14")).toBe(true);
    expect(columns.has("span:2026-03-08:2026-03-08")).toBe(true);
    expect(sql).toContain(
      "e.start_local_day <= cast('2026-03-08' as date) and e.through_day >= cast('2026-03-14' as date)",
    );
    expect(sql.split("cast('2026-03-14' as date)")).toHaveLength(2);
    expect(sql.split(" union all ")).toHaveLength(
      without.sql.split(" union all ").length,
    );
  });
});
