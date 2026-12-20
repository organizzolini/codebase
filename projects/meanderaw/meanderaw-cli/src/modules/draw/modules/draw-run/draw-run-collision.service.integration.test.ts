import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";

import {
  DRAW_RUN_TIMEOUT_MILLISECONDS,
  type DrawRunFixture,
  startDrawRun,
} from "../../../../../testing/draw-run";
import { meanderRecord } from "../../../../../testing/meanders";
import { HistoricalCorpusService } from "../../../corpus/modules/historical-corpus/historical-corpus.service";
import { DrawCodeService } from "../draw-code/draw-code.service";

import type * as FileSystemHelpers from "@codebase/testing/file-system";

/** The real, committed corpus, read as the draw command reads it. */
const HISTORICAL_CORPUS = new HistoricalCorpusService().entries();

vi.mock("node:fs/promises", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem();
});

/** Starts a fresh draw run over an emptied `meanders` table, with `--code` and logging mocked out. */
async function startMockedDrawRun(): Promise<DrawRunFixture> {
  return startDrawRun([
    { provide: DrawCodeService, useValue: createMock<DrawCodeService>() },
    { provide: LoggerService, useValue: createMock<LoggerService>() },
  ]);
}

/**
 * `DrawRunService`'s draw run over a database that already commits one hardcoded
 * entry's lattice address, split from
 * `draw-run.service.integration.test.ts` only for time. This case writes
 * before it draws, so it cannot share that file's draw run over an empty
 * database; in its own file vitest runs the two draw runs in parallel rather
 * than one after the other.
 */
describe("drawRunService draw run", () => {
  describe("over a database already holding a hardcoded entry's address", () => {
    let drawRun: DrawRunFixture;

    beforeEach(async () => {
      drawRun = await startMockedDrawRun();
      await drawRun.service.syncCharacteristics(drawRun.evaluators.catalog());
    });

    afterEach(async () => {
      await drawRun.close();
    });

    it(
      "ignores the draw run quietly when a hardcoded entry's lattice address is already committed",
      async () => {
        const duplicated = HISTORICAL_CORPUS.find((entry) =>
          drawRun.corpus.isPreserved(entry),
        );

        if (duplicated === undefined) {
          throw new Error(
            "no hardcoded entry is committed to collide a duplicate against",
          );
        }

        await drawRun.repository.save(
          meanderRecord({
            code: `${String(duplicated.columns).padStart(2, "0")}x${String(duplicated.rows).padStart(2, "0")}y${duplicated.code}`,
            columns: duplicated.columns,
            isHardcoded: false,
            lattice: duplicated.code,
            rows: duplicated.rows,
          }),
        );

        await expect(drawRun.drawRunService.run()).resolves.not.toThrow();
      },
      DRAW_RUN_TIMEOUT_MILLISECONDS,
    );
  });
});
