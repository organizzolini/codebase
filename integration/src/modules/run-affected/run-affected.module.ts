import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { ShareCacheHitsModule } from "./modules/share-cache-hits/share-cache-hits.module";
import { RunAffectedCommand } from "./run-affected.command";
import { RunAffectedService } from "./run-affected.service";

/** Provides the command that runs `nx affected` for one target. */
@Module({
  controllers: [],
  exports: [RunAffectedCommand, RunAffectedService],
  imports: [LoggerModule, ProcessesModule, ShareCacheHitsModule],
  providers: [RunAffectedCommand, RunAffectedService],
})
export class RunAffectedModule {}
