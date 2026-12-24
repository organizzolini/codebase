import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";

import {
  DRAW_RUN_TIMEOUT_MILLISECONDS,
  type DrawRunFixture,
  startDrawRun,
} from "../../../../../testing/draw-run";
import { snapshot } from "../../../../../testing/draw-snapshot";
import { DrawWriteService } from "../draw-write/draw-write.service";
import { PatternsService } from "../patterns/patterns.service";

/** A `--code` drawing no enumeration or corpus holds: nine columns of nothing. */
const TYPED = `09x02y${"0".repeat(18)}`;

/**
 * Draws into a throwaway Postgres at a small budget: what a draw leaves,
 * repeats, and hides until it commits.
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

  afterAll(async () => {
    await drawRun.close();
  });

  it("stores both halves, numbered from 1 in order of rows, columns and Code", async () => {
    await expect(
      count("meanderaw.meanders WHERE NOT is_hardcoded"),
    ).resolves.toBe(2079);
    await expect(count("meanderaw.meanders WHERE is_hardcoded")).resolves.toBe(
      963,
    );

    await expect(
      count(
        `(SELECT number, row_number() OVER (ORDER BY "rows", "columns", code COLLATE "C") AS place
          FROM meanderaw.meanders) AS ordered WHERE number <> place`,
      ),
    ).resolves.toBe(0);
  });

  it("links each meander to the tags its Code measures to, and to its patterns", async () => {
    const sample = await drawRun.repository.find({
      order: { number: "ASC" },
      take: 40,
    });
    const whirl = await drawRun.repository.findOneByOrFail({
      code: "04x03y6354c69c8a39",
    });

    for (const meander of [...sample, whirl]) {
      const { attributes, columns, rows } = drawRun.records.record(
        meander.code,
        meander,
      );
      const links = await drawRun.dataSource.query<{ slug: string }[]>(
        `SELECT tag.slug FROM meanderaw.meander_tags AS link
         INNER JOIN meanderaw.tags AS tag ON tag.id = link.tag_id
         WHERE link.meander_number = $1
           AND tag.slug NOT IN (SELECT slug FROM meanderaw.views)`,
        [meander.number],
      );

      expect(links.map(({ slug }) => slug).toSorted()).toStrictEqual(
        drawRun.tags.toSlugs({ attributes, columns, rows }).toSorted(),
      );
    }

    await expect(
      count(
        `meanderaw.meander_tags AS link
         INNER JOIN meanderaw.tags AS tag ON tag.id = link.tag_id
         WHERE tag.slug = 'whirl' AND link.meander_number = ${whirl.number}`,
      ),
    ).resolves.toBe(1);
  });

  it("keeps no value tag that nothing holds, and every tag under itself", async () => {
    await expect(
      count(
        `meanderaw.tags AS tag WHERE tag.value IS NOT NULL AND NOT EXISTS
          (SELECT 1 FROM meanderaw.meander_tags WHERE tag_id = tag.id)`,
      ),
    ).resolves.toBe(0);
    await expect(
      count("meanderaw.tag_trees WHERE ancestor_id = descendant_id"),
    ).resolves.toBe(await count("meanderaw.tags"));
  });

  it("fills no attribute table and leaves no aggregate marker", async () => {
    await expect(count("meanderaw.meander_characteristics")).resolves.toBe(0);
    await expect(count("meanderaw.aggregate_markers")).resolves.toBe(0);
  });

  it(
    "lets another connection read the old rows until the commit, then writes the same ones again",
    async () => {
      // A meander and a value only the old set holds.
      await drawRun.service.syncCharacteristics(drawRun.evaluators.catalog());
      await drawRun.command.run([], { code: TYPED });
      const before = await snapshot(drawRun.dataSource);

      expect(before).not.toStrictEqual(first);
      // Numbered next after the full draw.
      await expect(
        drawRun.repository.findOneByOrFail({ code: TYPED }),
      ).resolves.toMatchObject({
        number: 3043,
      });

      const patterns = drawRun.patterns;
      const write = patterns.refreshTagsAndPatterns.bind(patterns);
      let during: unknown;
      vi.spyOn(patterns, "refreshTagsAndPatterns").mockImplementationOnce(
        async (manager) => {
          await write(manager);
          // Every row is written and nothing committed yet.
          during = await snapshot(drawRun.dataSource);
        },
      );

      await drawRun.drawRunService.run();

      expect(during).toStrictEqual(before);
      await expect(snapshot(drawRun.dataSource)).resolves.toStrictEqual(first);
    },
    DRAW_RUN_TIMEOUT_MILLISECONDS,
  );

  it(
    "leaves the old rows when it fails midway, and numbers on after them",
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
      await expect(snapshot(drawRun.dataSource)).resolves.toStrictEqual(first);

      await drawRun.command.run([], { code: TYPED });

      await expect(
        drawRun.repository.findOneByOrFail({ code: TYPED }),
      ).resolves.toMatchObject({
        number: 3043,
      });
    },
    DRAW_RUN_TIMEOUT_MILLISECONDS,
  );

  it("leaves a full draw as it was when a Code it holds is drawn alone", async () => {
    await drawRun.drawRunService.run();
    const before = await snapshot(drawRun.dataSource);

    await drawRun.command.run([], { code: "04x03y6354c69c8a39" });

    await expect(snapshot(drawRun.dataSource)).resolves.toStrictEqual(before);
  });

  it(
    "leaves numbering alone when it fails after restarting the sequence",
    async () => {
      const numberOf = async (code: string): Promise<number> => {
        await drawRun.command.run([], { code });

        const drawn = await drawRun.repository.findOneByOrFail({ code });

        return drawn.number;
      };
      const last = await numberOf(`09x02y${"1".repeat(18)}`);
      vi.spyOn(
        drawRun.patterns,
        "refreshTagsAndPatterns",
      ).mockRejectedValueOnce(new Error("💥 after the restart"));

      await expect(drawRun.drawRunService.run()).rejects.toThrow(
        "💥 after the restart",
      );

      await expect(numberOf(`09x02y${"2".repeat(18)}`)).resolves.toBe(last + 1);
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
        // Two more writers start while the draw holds what it has written.
        others = Promise.all([
          drawRun.command.run([], { code: typed }),
          drawRun.patternsCommand.run(),
        ]);
        await expect
          .poll(async () => count("pg_locks WHERE NOT granted"), {
            timeout: 30_000,
          })
          .toBeGreaterThanOrEqual(2);
        await insert(...written);
      });

      await drawRun.drawRunService.run();
      await others;

      await expect(
        drawRun.repository.findOneByOrFail({ code: typed }),
      ).resolves.toMatchObject({
        number: 3043,
      });
      const drawn = await drawRun.dataSource.query<{ slug: string }[]>(
        `SELECT tag.slug FROM meanderaw.meander_tags AS link
         INNER JOIN meanderaw.tags AS tag ON tag.id = link.tag_id
         WHERE link.meander_number = 3043
           AND tag.slug NOT IN (SELECT slug FROM meanderaw.views)`,
      );
      const { attributes, columns, rows } = drawRun.records.record(typed);

      expect(drawn.map(({ slug }) => slug).toSorted()).toStrictEqual(
        drawRun.tags.toSlugs({ attributes, columns, rows }).toSorted(),
      );
      // Every tag under itself, and every child under its parent.
      await expect(
        count("meanderaw.tag_trees WHERE ancestor_id = descendant_id"),
      ).resolves.toBe(await count("meanderaw.tags"));
      await expect(
        count(
          `meanderaw.tag_edges AS edge WHERE NOT EXISTS
            (SELECT 1 FROM meanderaw.tag_trees AS tree
             WHERE tree.ancestor_id = edge.source_node
               AND tree.descendant_id = edge.target_node)`,
        ),
      ).resolves.toBe(0);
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

  it("is provided the writer and patterns it draws through", () => {
    expect(drawRun.writer).toBeInstanceOf(DrawWriteService);
    expect(drawRun.patterns).toBeInstanceOf(PatternsService);
  });
});
