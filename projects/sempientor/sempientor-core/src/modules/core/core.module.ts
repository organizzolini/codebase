import { Module } from "@nestjs/common";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { CoreService } from "./core.service";

/**
 * Wires up the sempientor logic over the shared database module. It holds no
 * logic yet; ingestion, surveys, assays, and renderers arrive as modules.
 */
@Module({
  controllers: [],
  exports: [CoreService],
  imports: [SempientorDatabaseModule],
  providers: [CoreService],
})
export class CoreModule {}
