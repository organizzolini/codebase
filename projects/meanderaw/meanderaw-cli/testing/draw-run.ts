import {
  CodeModule,
  DrawingModule,
  GeometryModule,
  MatrixModule,
  SymmetryModule,
} from "@codebase/meanderaw-core";
import {
  Meander,
  MEANDERAW_DATABASE_ENTITIES,
  MEANDERAW_DATABASE_MIGRATIONS,
  MeanderawDatabaseModule,
  MeanderawDatabaseService,
} from "@codebase/meanderaw-db";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { environmentSchema } from "../src/meanderaw-cli.constants";
import { CharacteristicsModule } from "../src/modules/characteristics/characteristics.module";
import { CharacteristicsService } from "../src/modules/characteristics/characteristics.service";
import { CorpusService } from "../src/modules/corpus/corpus.service";
import { HistoricalCorpusService } from "../src/modules/corpus/modules/historical-corpus/historical-corpus.service";
import { DrawCommand } from "../src/modules/draw/draw.command";
import { DrawCodeService } from "../src/modules/draw/modules/draw-code/draw-code.service";
import { DrawRecordService } from "../src/modules/draw/modules/draw-record/draw-record.service";
import { DrawRunService } from "../src/modules/draw/modules/draw-run/draw-run.service";
import { DrawEnumerationService } from "../src/modules/draw/modules/draw-run/modules/draw-enumeration/draw-enumeration.service";
import { DrawPoolService } from "../src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/draw-pool.service";
import { DrawWorkerService } from "../src/modules/draw/modules/draw-run/modules/draw-enumeration/modules/draw-pool/modules/draw-worker/draw-worker.service";
import { DrawWriteService } from "../src/modules/draw/modules/draw-write/draw-write.service";
import { PatternsCommand } from "../src/modules/draw/modules/patterns/patterns.command";
import { PatternsModule } from "../src/modules/draw/modules/patterns/patterns.module";
import { PatternsService } from "../src/modules/draw/modules/patterns/patterns.service";
import { EnumerationModule } from "../src/modules/enumeration/enumeration.module";
import { EnumerationService } from "../src/modules/enumeration/enumeration.service";
import { TagsModule } from "../src/modules/tags/tags.module";
import { TagsService } from "../src/modules/tags/tags.service";

import { DRAW_TEST_EDGE_BUDGET, DRAW_TEST_WORKERS } from "./draw-run-budget";

import type { Provider } from "@nestjs/common";
import type { DataSource, Repository } from "typeorm";

/** Time limit for one `DrawCommand` run, above the five-second default. */
export const DRAW_RUN_TIMEOUT_MILLISECONDS = 300_000;

/** Everything a draw-run case reads back from one compiled `DrawCommand`. */
export interface DrawRunFixture {
  /** Closes the module and stops its throwaway Postgres container. */
  close: () => Promise<void>;
  command: DrawCommand;
  corpus: CorpusService;
  /** The connection, for reading the catalog and the bridge back. */
  dataSource: DataSource;
  /** Executes the full draw run directly. */
  drawRunService: DrawRunService;
  enumeration: EnumerationService;
  /** The evaluators the draw run measures with, to recompute what a row should hold. */
  evaluators: CharacteristicsService;
  /** The pattern step a draw runs last. */
  patterns: PatternsService;
  /** The `patterns` command, a writer of its own. */
  patternsCommand: PatternsCommand;
  /** Builds the row a Code describes, as the draw run would write it. */
  records: DrawRecordService;
  repository: Repository<Meander>;
  /** The database service the command writes through. */
  service: MeanderawDatabaseService;
  /** The tags a draw links meanders to. */
  tags: TagsService;
  /** What a draw writes its rows through. */
  writer: DrawWriteService;
}

/**
 * Starts a throwaway Postgres container and compiles the draw run module over
 * it. Callers mock `node:fs/promises` themselves.
 */
export async function startDrawRun(
  mocks: readonly Provider[],
): Promise<DrawRunFixture> {
  const database = await startDatabaseTestingModule({
    analytical: true,
    database: MeanderawDatabaseModule,
    entities: [...MEANDERAW_DATABASE_ENTITIES],
    imports: [
      GeometryModule,
      CharacteristicsModule,
      CodeModule,
      EnumerationModule,
      SymmetryModule,
      DrawingModule,
      MatrixModule,
      PatternsModule,
      TagsModule,
    ],
    migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
    project: "meanderaw",
    providers: [
      DrawCommand,
      DrawCodeService,
      DrawEnumerationService,
      DrawPoolService,
      DrawRecordService,
      DrawRunService,
      DrawWorkerService,
      DrawWriteService,
      CorpusService,
      HistoricalCorpusService,
      PatternsCommand,
      ...mocks,
    ],
    validate: (config) =>
      environmentSchema.parse({
        ...config,
        DRAW_EDGE_BUDGET: DRAW_TEST_EDGE_BUDGET,
        DRAW_WORKERS: DRAW_TEST_WORKERS,
      }),
  });

  return {
    close: database.close,
    command: await database.module.resolve(DrawCommand),
    corpus: database.module.get(CorpusService),
    dataSource: database.dataSource,
    drawRunService: database.module.get(DrawRunService),
    enumeration: database.module.get(EnumerationService),
    evaluators: database.module.get(CharacteristicsService),
    patterns: database.module.get(PatternsService, { strict: false }),
    patternsCommand: await database.module.resolve(PatternsCommand),
    records: database.module.get(DrawRecordService),
    repository: database.repository(Meander),
    service: database.module.get(MeanderawDatabaseService),
    tags: database.module.get(TagsService, { strict: false }),
    writer: database.module.get(DrawWriteService),
  };
}
