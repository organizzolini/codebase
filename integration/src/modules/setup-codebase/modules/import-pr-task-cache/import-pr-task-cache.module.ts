import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { TaskDatabaseModule } from "../../../task-database/task-database.module";

import { ImportPrTaskCacheCommand } from "./import-pr-task-cache.command";
import { ImportPrTaskCacheService } from "./import-pr-task-cache.service";

/** Provides the command that imports a pull request's Nx cache into its merge group. */
@Module({
  controllers: [],
  exports: [ImportPrTaskCacheCommand, ImportPrTaskCacheService],
  imports: [LoggerModule, ProcessesModule, TaskDatabaseModule],
  providers: [ImportPrTaskCacheCommand, ImportPrTaskCacheService],
})
export class ImportPrTaskCacheModule {}
