import { createMock } from "@golevelup/ts-vitest";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { MeanderawDatabaseAggregatesService } from "@codebase/meanderaw-db";
import { LoggerService } from "@codebase/observability";

import {
  bruteForceAggregates,
  derivedAbsent,
  storedAggregates,
} from "../../../../../testing/aggregates";
import {
  bridgeRows,
  storedCharacteristics,
} from "../../../../../testing/bridge";
import {
  DRAW_RUN_TIMEOUT_MILLISECONDS,
  type DrawRunFixture,
  startDrawRun,
} from "../../../../../testing/draw-run";
import {
  CHARACTERISTIC_KEYS,
  PATTERN_CHARACTERISTIC_KEYS,
} from "../../../characteristics/characteristics.constants";
import { HistoricalCorpusService } from "../../../corpus/modules/historical-corpus/historical-corpus.service";
import { DrawCodeService } from "../draw-code/draw-code.service";

/** The real, committed corpus, read as the draw command reads it. */
const HISTORICAL_CORPUS = new HistoricalCorpusService().entries();

const { writes } = vi.hoisted(() => ({ writes: new Map<string, string>() }));

/**
 * The page writes stay off disk, and each page's pieces are read into the
 * one string it would have written, so a case can assert on what a draw run
 * writes without a draw run writing a real file.
 */
vi.mock("node:fs/promises", () => ({
  mkdir: vi.fn<() => Promise<void>>(),
  writeFile: vi.fn<
    (path: string, data: AsyncIterable<string>) => Promise<void>
  >(async (path, data) => {
    let page = "";

    for await (const piece of data) {
      page += piece;
    }

    writes.set(path, page);
  }),
}));

/** Historical corpus entries kept as hardcoded rows, to catch drift. */
const HISTORICAL_CORPUS_PRESERVED = 1026;

/** Starts a fresh draw run over an emptied `meanders` table, with `--code` and logging mocked out. */
async function startMockedDrawRun(): Promise<DrawRunFixture> {
  return startDrawRun([
    { provide: DrawCodeService, useValue: createMock<DrawCodeService>() },
    { provide: LoggerService, useValue: createMock<LoggerService>() },
  ]);
}

/**
 * Drives the whole of `DrawCommand`'s draw run — the generalized enumeration
 * and the historical corpus's hardcoded ingestion — against a real TypeORM
 * connection to a throwaway Postgres container, and asserts on the rows it
 * persists. It is spec
 * #813's highest seam for this command, and the direct successor to the
 * file-tree assertions `draw.command.unit.test.ts` made by mocking
 * `node:fs/promises` while the procedural pipeline still wrote
 * one.
 *
 * The cases over a database already holding a hardcoded entry's address and
 * over an already-populated one run draw runs of their own, so they live in
 * `draw-run-collision.service.integration.test.ts` and
 * `draw-run-regeneration.service.integration.test.ts`, where vitest runs
 * them beside this file's shared draw run rather than after it.
 *
 * **This is what proves the two halves do not collide.** Both halves
 * write through the same unique index over a meander's lattice address.
 * The hardcoded half is ingested first and the draw run skips any Code it
 * already holds, so a collision across the halves resolves to the
 * hardcoded row, while one within either half still fails its insert.
 * Nothing short of running both halves for real catches a collision: each
 * half passes its own suite alone.
 *
 * `HISTORICAL_CORPUS` is the real, committed corpus rather than a
 * fixture — `DrawCommand.run` reads it from `HistoricalCorpusService` — and the enumeration is the real budgeted walk, so
 * this drives thousands of rows through the decoder, renderer, and
 * Characteristic computation. That is real work rather than a hang, and the
 * timeout is declared rather than left to the default five seconds.
 */
describe("drawCommand draw run", () => {
  /**
   * One draw run, shared by every case that only reads what an empty database
   * ends up holding. Each draw run costs 45–90 seconds on a CI runner, and
   * running it once per case made this file the whole of 🧑‍🔬 Test's critical
   * path. None of these cases writes to the database, so sharing the run
   * changes no assertion.
   */
  describe("over an empty database", () => {
    let drawRun: DrawRunFixture;
    let brute: Awaited<ReturnType<typeof bruteForceAggregates>>;
    let derived: Awaited<ReturnType<typeof derivedAbsent>>;
    let rebuilds = 0;

    beforeAll(async () => {
      const rebuild = vi.spyOn(
        MeanderawDatabaseAggregatesService.prototype,
        "rebuild",
      );

      drawRun = await startMockedDrawRun();
      await drawRun.service.syncCharacteristics(drawRun.evaluators.catalog());
      await drawRun.drawRunService.run();
      rebuilds = rebuild.mock.calls.length;
      // Counted once here, in memory, since it dwarfs the cases that read it.
      brute = await bruteForceAggregates(drawRun.dataSource);
      derived = await derivedAbsent(drawRun.dataSource);
    }, DRAW_RUN_TIMEOUT_MILLISECONDS);

    afterAll(async () => {
      await drawRun.close();
    });

    it("persists both halves of the corpus, with neither colliding with the other", async () => {
      const expectedEnumerated = drawRun.enumeration
        .shapes()
        .reduce(
          (total, shape) => total + drawRun.enumeration.enumerate(shape).length,
          0,
        );
      const expectedHardcoded = 963;

      await expect(
        drawRun.repository.countBy({ isHardcoded: false }),
      ).resolves.toBe(expectedEnumerated);
      await expect(
        drawRun.repository.countBy({ isHardcoded: true }),
      ).resolves.toBe(expectedHardcoded);
    });

    it("rebuilds output/index.html and a page per pattern from the draw run's own rows once both halves have committed", async () => {
      const [{ count }]: [{ count: string }] = await drawRun.dataSource.query(
        `SELECT COUNT(*) AS count
         FROM meanderaw.meander_characteristics bridge
         JOIN meanderaw.characteristics catalog ON catalog.id = bridge.characteristic_id
         WHERE catalog.key = 'isWhirl'`,
      );
      const whirls = Number(count);

      expect(whirls).toBeGreaterThan(0);
      expect(writes.get("output/index.html")).toContain(
        `<a href="patterns/isWhirl.html">isWhirl</a> <span>${whirls}</span>`,
      );
      expect(writes.get("output/patterns/isWhirl.html")).toContain(
        '<section id="isWhirl">',
      );
      expect(writes.get("output/patterns/isWhirl.html")).toContain(
        "04x03y6354c69c8a39",
      );
    });

    it("preserves exactly the 1026 entries the retired constants files held, whatever the draw run's budget", () => {
      expect(
        HISTORICAL_CORPUS.filter((entry) => drawRun.corpus.isPreserved(entry)),
      ).toHaveLength(HISTORICAL_CORPUS_PRESERVED);
    });

    it("measures every ingested corpus entry rather than carrying a label over, so a hardcoded whirl holds isWhirl", async () => {
      const whirl = await drawRun.repository.findOneByOrFail({
        code: "04x03y6354c69c8a39",
      });

      expect(whirl.isHardcoded).toBe(true);
      await expect(
        storedCharacteristics(drawRun.dataSource, whirl.code),
      ).resolves.toMatchObject({ isWhirl: true });
    });

    it("ends with every count table equal to a brute-force count of what it drew, and rebuilt exactly once", async () => {
      const { absent: _absent, ...counted } = brute;

      expect(rebuilds).toBe(1);
      expect(counted.values).not.toHaveLength(0);
      expect(counted.pairs).not.toHaveLength(0);
      expect(counted.shapes).not.toHaveLength(0);
      await expect(storedAggregates(drawRun.dataSource)).resolves.toStrictEqual(
        counted,
      );
    });

    it("lets a reader derive every 0 or false bucket from the stored tables, as the shape total minus what is stored", () => {
      expect(derived).toStrictEqual(brute.absent);
    });

    it("rebuilds the same tables when the aggregate command runs on its own", async () => {
      const drawn = await storedAggregates(drawRun.dataSource);

      await drawRun.aggregate.run();

      await expect(storedAggregates(drawRun.dataSource)).resolves.toStrictEqual(
        drawn,
      );
    });

    it("registers exactly one catalog row per evaluator, and isReducible beside them, marking each pattern characteristic", async () => {
      const catalog: { isPattern: boolean; key: string }[] =
        await drawRun.dataSource.query(
          `SELECT key, is_pattern AS "isPattern" FROM meanderaw.characteristics ORDER BY key`,
        );

      expect(catalog.map(({ key }) => key)).toStrictEqual(
        [...CHARACTERISTIC_KEYS, "isReducible"].toSorted(),
      );
      expect(
        catalog.filter(({ isPattern }) => isPattern).map(({ key }) => key),
      ).toStrictEqual([...PATTERN_CHARACTERISTIC_KEYS].toSorted());
    });

    it("writes a bridge row only for a true boolean, as 1, and a number above 0, so a sample of meanders holds exactly what it measures", async () => {
      const sample = await drawRun.repository.find({
        order: { code: "ASC" },
        take: 60,
      });
      const whirl = await drawRun.repository.findOneByOrFail({
        code: "04x03y6354c69c8a39",
      });

      for (const { code } of [...sample, whirl]) {
        await expect(
          storedCharacteristics(drawRun.dataSource, code),
        ).resolves.toStrictEqual(
          drawRun.evaluators.stored(
            drawRun.evaluators.compute(code),
            drawRun.evaluators.isReducible(code),
          ),
        );
      }

      const [{ unwritten }]: [{ unwritten: string }] =
        await drawRun.dataSource.query(
          `SELECT COUNT(*) AS unwritten
           FROM meanderaw.meander_characteristics bridge
           JOIN meanderaw.characteristics catalog ON catalog.id = bridge.characteristic_id
           WHERE bridge.value <= 0 OR (catalog.value_type = 'boolean' AND bridge.value <> 1)`,
        );

      expect(Number(unwritten)).toBe(0);
      await expect(bridgeRows(drawRun.dataSource)).resolves.not.toHaveLength(0);
    });
  });
});
