import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { WorkspaceModule } from "../../../workspace/workspace.module";

import { LimitsService } from "./limits.service";

/**
 * NestJS module that lists every project's limits.
 *
 * Imports the configuration and workspace modules rather than reimplementing
 * them, so the listing finds the same projects, skips the same exclusions, and
 * resolves limits through the one resolver a gate reads.
 */
@Module({
  controllers: [],
  exports: [LimitsService],
  imports: [ConfigurationModule, LoggerModule, WorkspaceModule],
  providers: [LimitsService],
})
export class LimitsModule {}
