import { ConfigModule } from "@nestjs/config";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  CodeModule,
  DrawingModule,
  SymmetryModule,
} from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { environmentSchema } from "../../../../../../../../meanderaw-cli.constants";
import { CharacteristicsModule } from "../../../../../../../characteristics/characteristics.module";
import { EnumerationModule } from "../../../../../../../enumeration/enumeration.module";
import { DrawRecordService } from "../../../../../draw-record/draw-record.service";

import { DrawPoolService } from "./draw-pool.service";
import { DrawWorkerService } from "./modules/draw-worker/draw-worker.service";

import type { DrawWorkerItem } from "./draw-pool.types";
import type { MeanderRecord, MeanderShape } from "@codebase/meanderaw-db";

/** Compiles a pool over the real drawing services, with `workers` threads. */
async function compilePool(workers: number): Promise<DrawPoolService> {
  const { instance } = await buildTestingModule(DrawPoolService, {
    imports: [
      ConfigModule.forRoot({
        ignoreEnvFile: true,
        isGlobal: true,
        validate: () => environmentSchema.parse({ DRAW_WORKERS: workers }),
      }),
      CharacteristicsModule,
      CodeModule,
      DrawingModule,
      EnumerationModule,
      SymmetryModule,
    ],
    providers: [DrawRecordService, DrawWorkerService],
  });

  return instance;
}

/** Reads every row a pool draws for one shape, across every batch it hands back. */
async function rowsOf(
  pool: DrawPoolService,
  shape: MeanderShape,
): Promise<MeanderRecord[]> {
  const rows: MeanderRecord[] = [];

  const items: DrawWorkerItem[] = [];

  for await (const codes of pool.codes(shape)) {
    items.push(...codes.map((code) => ({ code, isHardcoded: false })));
  }

  for await (const batch of pool.records(shape, items)) {
    rows.push(...batch);
  }

  return rows;
}

/**
 * Drives the pool through real worker threads, each booting its own
 * `DrawWorkerModule` from `src/worker.ts`, against the same pool drawing
 * in-process. Nothing short of real threads proves the worker entry point
 * boots, receives a batch, and posts back rows the main thread can write.
 */
describe("drawPoolService across worker threads", () => {
  let inProcess: DrawPoolService;
  let threaded: DrawPoolService;

  beforeAll(async () => {
    // Each worker's swc loader needs the decorator settings the start target
    // passes it through this variable.
    vi.stubEnv("SWC_NODE_PROJECT", "configuration/tsconfig.json");
    inProcess = await compilePool(0);
    threaded = await compilePool(2);
  });

  afterAll(async () => {
    await threaded.close();
    vi.unstubAllEnvs();
  });

  it("draws exactly the rows, in exactly the order, a pool with no workers draws", async () => {
    const shape = { columns: 2, rows: 3 };
    const expected = await rowsOf(inProcess, shape);

    expect(expected).toHaveLength(204);
    await expect(rowsOf(threaded, shape)).resolves.toStrictEqual(expected);
  });
});
