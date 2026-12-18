import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import {
  CodeModule,
  DrawingModule,
  SymmetryModule,
} from "@codebase/meanderaw-core";

import { environmentSchema } from "../../../../../../../../../../meanderaw-cli.constants";
import { EnumerationModule } from "../../../../../../../../../enumeration/enumeration.module";
import { DrawRecordModule } from "../../../../../../../draw-record/draw-record.module";

import { DrawWorkerService } from "./draw-worker.service";

/**
 * What one draw run worker thread boots: the services that turn an orbit
 * minimum into a row, and nothing that writes one.
 *
 * A worker holds no database connection; rows travel back to the main thread,
 * which inserts them.
 */
@Module({
  controllers: [],
  exports: [DrawWorkerService],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (config: Record<string, unknown>) =>
        environmentSchema.parse(config),
    }),
    CodeModule,
    DrawRecordModule,
    DrawingModule,
    EnumerationModule,
    SymmetryModule,
  ],
  providers: [DrawWorkerService],
})
export class DrawWorkerModule {}
