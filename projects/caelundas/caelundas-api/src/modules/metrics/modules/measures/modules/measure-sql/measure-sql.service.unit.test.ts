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

/** The statements of every seeded measure, over the given tag graph. */
async function compile(
  options: Partial<MeasureSqlOptions> = {},
  roots: readonly TagSpec[] = [TEMPORALITY],
): Promise<ReturnType<MeasureSqlService["compile"]>> {
  const { instance } = await buildTestingModule(MeasureSqlService);

  return instance.compile({
    columns: [],
    index: await createTagIndex(roots),
    measures: [...createSeedCatalog().measures.values()],
    places: new Map(),
    source: "sourced as (select 1)",
    suffixes: new Map(),
    timezone: "Europe/London",
    ...options,
  });
}

describe(MeasureSqlService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MeasureSqlService);

    expect(instance).toBeInstanceOf(MeasureSqlService);
  });

  it("gives every measure a column of one of its statements", async () => {
    expect.hasAssertions();

    const { columns, statements } = await compile();
    const sql = statements.join("\n");

    const slugs = [...createSeedCatalog().measures.keys()];

    expect(slugs.filter((slug) => !columns.has(slug))).toStrictEqual([]);

    for (const column of columns.values()) {
      expect(sql).toContain(column);
    }
  });

  it("narrows progressive measures to the Progressive tag and those beneath", async () => {
    expect.hasAssertions();

    const { statements } = await compile();
    const sql = statements.join("\n");

    expect(sql).toContain(
      `(l.tag_id = cast('progressive' as uuid) or l.tag_id = cast('exact' as uuid)) and l."start" >= (select min(start) from matched) and l."start" <= (select max(start) from matched)`,
    );

    const without = await compile({}, []);

    expect(without.statements.join("\n")).toContain("where (false)");
  });

  it("counts distinct columns, tags beneath a tag and places, each apart", async () => {
    expect.hasAssertions();

    const { columns, statements } = await compile({
      columns: ["name", "start", "end", "duration"],
      measures: [],
      places: new Map([
        ["nothing", []],
        ["planet", [["mars", 1]] as const],
      ]),
      suffixes: new Map([
        ["nothing", []],
        ["planet", [["mars", 0]] as const],
      ]),
    });

    expect([...columns.keys()]).toStrictEqual([
      "column:name",
      "column:start",
      "column:end",
      "column:duration",
      "tag:planet",
      "place:planet",
    ]);
    expect(statements.join("\n")).toContain("timezone('Europe/London'");
  });

  it("doubles a quote in the zone", async () => {
    expect.hasAssertions();

    const { statements } = await compile({
      columns: ["start"],
      measures: [],
      timezone: "Nowhere/O'Hare",
    });

    expect(statements.join("\n")).toContain("timezone('Nowhere/O''Hare'");
  });

  it("takes the median where a percentile names no argument", async () => {
    expect.hasAssertions();

    const measures = [...createSeedCatalog().measures.values()]
      .filter(({ aggregate }) => aggregate === "progressive-percentile")
      .map((measure) => ({ ...measure, argument: null }));
    const { statements } = await compile({ measures });

    expect(statements.join("\n")).toContain("percentile_cont(0.5)");
  });

  it("counts events where a measure names no reading", async () => {
    expect.hasAssertions();

    const measures = [...createSeedCatalog().measures.values()]
      .filter(({ aggregate }) => aggregate === "count-distinct")
      .map((measure) => ({ ...measure, read: null }));
    const { statements } = await compile({ measures });

    expect(statements.join("\n")).toContain("select e.k, 1 as x from spanned");
  });
});
