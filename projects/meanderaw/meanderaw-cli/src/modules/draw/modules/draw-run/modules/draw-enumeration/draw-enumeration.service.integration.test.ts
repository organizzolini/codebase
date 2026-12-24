import { ConfigModule } from "@nestjs/config";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  CodeModule,
  DrawingModule,
  SymmetryModule,
} from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { environmentSchema } from "../../../../../../meanderaw-cli.constants";
import { CharacteristicsModule } from "../../../../../characteristics/characteristics.module";
import { CorpusModule } from "../../../../../corpus/corpus.module";
import { EnumerationModule } from "../../../../../enumeration/enumeration.module";
import { DrawRecordService } from "../../../draw-record/draw-record.service";

import { DrawEnumerationService } from "./draw-enumeration.service";
import { DrawPoolService } from "./modules/draw-pool/draw-pool.service";
import { DrawWorkerService } from "./modules/draw-pool/modules/draw-worker/draw-worker.service";

import type { NumberedMeander } from "./draw-enumeration.types";

/** Compiles the enumeration over the real drawing services, with `workers` threads. */
async function compile(workers: number): Promise<DrawEnumerationService> {
  const { instance } = await buildTestingModule(DrawEnumerationService, {
    imports: [
      ConfigModule.forRoot({
        ignoreEnvFile: true,
        isGlobal: true,
        validate: () =>
          environmentSchema.parse({
            DRAW_EDGE_BUDGET: 12,
            DRAW_WORKERS: workers,
          }),
      }),
      CharacteristicsModule,
      CodeModule,
      CorpusModule,
      DrawingModule,
      EnumerationModule,
      SymmetryModule,
    ],
    providers: [DrawPoolService, DrawRecordService, DrawWorkerService],
  });

  return instance;
}

/** Every record of a whole draw. */
async function drawn(
  service: DrawEnumerationService,
): Promise<NumberedMeander[]> {
  const records: NumberedMeander[] = [];

  for await (const batch of service.batches()) records.push(...batch);

  return records;
}

/** A draw's numbered records, with the threads it boots. */
describe(DrawEnumerationService, () => {
  let records: NumberedMeander[];

  beforeAll(async () => {
    // Each worker's swc loader needs the decorator settings the start target
    // passes it through this variable.
    vi.stubEnv("SWC_NODE_PROJECT", "configuration/tsconfig.json");
    records = await drawn(await compile(0));
  });

  afterAll(() => {
    vi.unstubAllEnvs();
  });

  it("numbers every meander from 1, in order of rows, columns and Code", () => {
    const ordered = records.toSorted(
      (first, second) =>
        first.rows - second.rows ||
        first.columns - second.columns ||
        (first.code < second.code ? -1 : 1),
    );

    expect(records.map(({ number }) => number)).toStrictEqual(
      records.map((_record, index) => index + 1),
    );
    expect(records.map(({ code }) => code)).toStrictEqual(
      ordered.map(({ code }) => code),
    );
    expect(new Set(records.map(({ code }) => code)).size).toBe(records.length);
    expect(records.filter(({ isHardcoded }) => !isHardcoded)).toHaveLength(
      2079,
    );
    expect(records.filter(({ isHardcoded }) => isHardcoded)).toHaveLength(963);
  });

  it("numbers and measures them the same across several worker threads", async () => {
    await expect(drawn(await compile(3))).resolves.toStrictEqual(records);
  });
});
