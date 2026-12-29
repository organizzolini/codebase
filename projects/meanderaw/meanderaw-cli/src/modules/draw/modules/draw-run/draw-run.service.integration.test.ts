import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { LoggerService } from "@codebase/observability";

import {
  DRAW_RUN_TIMEOUT_MILLISECONDS,
  type DrawRunFixture,
  startDrawRun,
} from "../../../../../testing/draw-run";
import { snapshot } from "../../../../../testing/draw-snapshot";
import { DrawWriteService } from "../draw-write/draw-write.service";

/** A `--code` drawing no enumeration or corpus holds: nine columns of nothing. */
const TYPED = `09x02y${"0".repeat(18)}`;

/**
 * How many meanders each pattern holds in this suite's draw, so a changed
 * definition shows its effect.
 */
const PATTERN_COUNTS = {
  antlers: 7,
  arcade: 9,
  bars: 16,
  battlements: 3,
  beads: 8,
  boxes: 26,
  brackets: 37,
  brambles: 2,
  branches: 0,
  bricks: 8,
  burrs: 3,
  cages: 2,
  chain: 8,
  clasps: 18,
  coils: 1,
  comb: 17,
  cross: 9,
  dashes: 39,
  dots: 10,
  "double-chain": 8,
  elbows: 4,
  filigree: 19,
  flags: 6,
  fork: 19,
  girders: 4,
  hedges: 30,
  honeycomb: 9,
  hooks: 3,
  kites: 13,
  ladder: 16,
  lanterns: 1,
  lines: 12,
  links: 5,
  loops: 0,
  mesh: 17,
  panes: 1,
  parallel: 108,
  parquet: 31,
  pickets: 5,
  railway: 44,
  rivers: 100,
  "s-bends": 2,
  scrolls: 0,
  snake: 17,
  sprouts: 13,
  stairs: 0,
  staples: 35,
  streams: 191,
  swirl: 18,
  switchbacks: 8,
  tees: 1,
  thicket: 0,
  thistles: 1,
  tracks: 234,
  vines: 19,
  waterfalls: 66,
  whirl: 18,
  windows: 5,
};

/**
 * Draws into a throwaway Postgres at a small budget: what a draw leaves,
 * repeats, and shows as it goes.
 */
describe("drawRunService draw run", () => {
  let drawRun: DrawRunFixture;
  let first: Awaited<ReturnType<typeof snapshot>>;

  const query = async <Row>(sql: string): Promise<Row[]> =>
    drawRun.dataSource.query<Row[]>(sql);

  const count = async (from: string): Promise<number> => {
    const [row] = await query<{ count: string }>(
      `SELECT count(*) AS count FROM ${from}`,
    );

    return Number(row?.count);
  };

  beforeAll(async () => {
    // The real logger, which refuses a message it does not accept.
    drawRun = await startDrawRun([LoggerService]);
    await drawRun.drawRunService.run();
    first = await snapshot(drawRun.dataSource);
  }, DRAW_RUN_TIMEOUT_MILLISECONDS);

  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    await drawRun.close();
  });

  it("stores both halves", async () => {
    await expect(
      count("meanderaw.meanders WHERE NOT is_hardcoded"),
    ).resolves.toBe(2079);
    await expect(count("meanderaw.meanders WHERE is_hardcoded")).resolves.toBe(
      963,
    );
  });

  it("holds each pattern on as many meanders as recorded", async () => {
    const rows = await query<{ meanders: string; slug: string }>(
      `SELECT value.slug, count(link.meander_id) AS meanders
       FROM meanderaw.attributes AS value
       INNER JOIN meanderaw.attributes AS field
         ON field.id = value.parent_id AND field.slug = 'pattern'
       LEFT JOIN meanderaw.meander_attributes AS link ON link.attribute_id = value.id
       GROUP BY value.slug ORDER BY value.slug`,
    );

    expect(
      Object.fromEntries(
        rows.map(({ meanders, slug }) => [slug, Number(meanders)]),
      ),
    ).toStrictEqual(PATTERN_COUNTS);
  });

  /** The slugs a stored meander links to. */
  const linked = async (code: string): Promise<string[]> => {
    const { attributes = [] } = await drawRun.repository.findOneOrFail({
      order: { attributes: { slug: "ASC" } },
      relations: { attributes: true },
      where: { code },
    });

    return attributes.map(({ slug }) => slug).toSorted();
  };

  /** The slugs a Code's measurements name. */
  const measured = (code: string, isHardcoded?: boolean): string[] => {
    const record = drawRun.records.record(code, undefined, isHardcoded);

    return drawRun.catalog.toSlugs(record).toSorted();
  };

  it("links each meander to the attributes its Code measures to, patterns included", async () => {
    const sample = await drawRun.repository.find({
      order: { code: "ASC", columns: "ASC", rows: "ASC" },
      take: 40,
    });
    const whirl = await drawRun.repository.findOneByOrFail({
      code: "04x03y6354c69c8a39",
    });

    for (const { code, isHardcoded } of [...sample, whirl]) {
      await expect(linked(code)).resolves.toStrictEqual(
        measured(code, isHardcoded),
      );
    }

    await expect(linked(whirl.code)).resolves.toContain("whirl");
  });

  it("keeps no value that nothing holds", async () => {
    await expect(
      count(
        `meanderaw.attributes AS attribute WHERE attribute.value IS NOT NULL AND NOT EXISTS
          (SELECT 1 FROM meanderaw.meander_attributes WHERE attribute_id = attribute.id)`,
      ),
    ).resolves.toBe(0);
  });

  it("links no meander to a field, nor to two values of one number", async () => {
    const numbers = `meanderaw.attributes AS value WHERE value.value IS NOT NULL`;

    await expect(count(numbers)).resolves.toBeGreaterThan(0);
    // The API counts a number as the sum of its values' links.
    await expect(
      count(
        `(SELECT link.meander_id FROM meanderaw.meander_attributes AS link
          INNER JOIN meanderaw.attributes AS value
            ON value.id = link.attribute_id AND value.value IS NOT NULL
          GROUP BY link.meander_id, value.parent_id
          HAVING count(*) > 1) AS doubled`,
      ),
    ).resolves.toBe(0);
    await expect(
      count(
        `(SELECT parent_id FROM meanderaw.attributes WHERE parent_id IS NOT NULL
          GROUP BY parent_id HAVING count(value) NOT IN (0, count(*))) AS mixed`,
      ),
    ).resolves.toBe(0);
    await expect(
      count(
        `meanderaw.meander_attributes AS link
         INNER JOIN meanderaw.attributes AS field
           ON field.id = link.attribute_id AND field.parent_id IS NULL`,
      ),
    ).resolves.toBe(0);
  });

  it(
    "shows another connection each batch as it goes, and marks one change at the end",
    async () => {
      // A meander and a value only the old set holds.
      await drawRun.command.run([], { code: TYPED });
      // Its mark still waits when the draw starts.
      await expect(
        count("meanderaw_analytical.ingest_changes"),
      ).resolves.toBeGreaterThan(0);
      const writer = drawRun.writer;
      const insert = writer.insert.bind(writer);
      const seen: { marks: number; meanders: number }[] = [];
      vi.spyOn(writer, "insert").mockImplementation(async (...written) => {
        seen.push({
          marks: await count("meanderaw_analytical.ingest_changes"),
          meanders: await count("meanderaw.meanders"),
        });
        await insert(...written);
      });

      await drawRun.drawRunService.run();

      expect(seen[0]?.meanders).toBe(0);
      expect(seen[1]?.meanders).toBeGreaterThan(0);
      expect(seen.every(({ marks }) => marks === 0)).toBe(true);
      await expect(
        count("meanderaw_analytical.ingest_changes"),
      ).resolves.toBeGreaterThan(0);
      await expect(snapshot(drawRun.dataSource)).resolves.toStrictEqual(first);
    },
    DRAW_RUN_TIMEOUT_MILLISECONDS,
  );

  it("empties nothing while an ingest is reading", async () => {
    const before = await count("meanderaw.meanders");
    vi.spyOn(drawRun.writer, "insert").mockRejectedValue(new Error("💥 stop"));
    let draw: Promise<unknown> = Promise.resolve();

    await drawRun.dataSource.transaction(async (ingest) => {
      await ingest.query(
        "SELECT pg_advisory_xact_lock(hashtext('meanderaw_analytical'))",
      );
      draw = Promise.allSettled([drawRun.drawRunService.run()]);
      await expect
        .poll(async () => count("pg_locks WHERE NOT granted"))
        .toBeGreaterThanOrEqual(1);

      await expect(count("meanderaw.meanders")).resolves.toBe(before);
    });
    await draw;

    await expect(count("meanderaw.meanders")).resolves.toBe(0);
  });

  it(
    "keeps the batches before a failure, and the next draw starts over",
    async () => {
      const writer = drawRun.writer;
      const insert = writer.insert.bind(writer);
      let batches = 0;
      vi.spyOn(writer, "insert").mockImplementation(async (...written) => {
        batches += 1;
        if (batches === 3) throw new Error("💥 midway");

        await insert(...written);
      });

      await expect(drawRun.drawRunService.run()).rejects.toThrow("💥 midway");
      await expect(count("meanderaw.meanders")).resolves.toBeGreaterThan(0);

      vi.restoreAllMocks();
      await drawRun.drawRunService.run();

      await expect(snapshot(drawRun.dataSource)).resolves.toStrictEqual(first);
    },
    DRAW_RUN_TIMEOUT_MILLISECONDS,
  );

  it(
    "leaves a full draw as it was when a Code it holds is drawn alone",
    async () => {
      await drawRun.drawRunService.run();
      const before = await snapshot(drawRun.dataSource);

      await drawRun.command.run([], { code: "04x03y6354c69c8a39" });

      await expect(snapshot(drawRun.dataSource)).resolves.toStrictEqual(before);
    },
    DRAW_RUN_TIMEOUT_MILLISECONDS,
  );

  it(
    "makes a second writer wait for the draw, and both succeed",
    async () => {
      const typed = `09x02y${"3".repeat(18)}`;
      const writer = drawRun.writer;
      const insert = writer.insert.bind(writer);
      let others: Promise<unknown> = Promise.resolve();
      vi.spyOn(writer, "insert").mockImplementationOnce(async (...written) => {
        // A second writer starts while the draw holds what it has written.
        others = drawRun.command.run([], { code: typed });
        await expect
          .poll(async () => count("pg_locks WHERE NOT granted"), {
            timeout: 30_000,
          })
          .toBeGreaterThanOrEqual(1);
        await insert(...written);
      });

      await drawRun.drawRunService.run();
      await others;

      await expect(linked(typed)).resolves.toStrictEqual(measured(typed, true));
    },
    DRAW_RUN_TIMEOUT_MILLISECONDS,
  );

  it("succeeds, with a warning, when the vacuum after its commit fails", async () => {
    const logger = vi.spyOn(LoggerService.prototype, "warn");
    vi.spyOn(drawRun.writer, "vacuum").mockRejectedValueOnce(
      new Error("💥 no vacuum"),
    );

    await expect(drawRun.drawRunService.run()).resolves.toBeUndefined();

    expect(logger).toHaveBeenCalledWith(
      "🧹 Skipped the vacuum after a draw",
      undefined,
      {
        error: "Error: 💥 no vacuum",
      },
    );
    await expect(snapshot(drawRun.dataSource)).resolves.toStrictEqual(first);
  });

  it("is provided the writer it draws through", () => {
    expect(drawRun.writer).toBeInstanceOf(DrawWriteService);
  });
});
