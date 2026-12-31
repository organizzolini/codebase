import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { TracedProjectsModule } from "../../../workspace/modules/traced-projects/traced-projects.module";

import { LimitsService } from "./limits.service";

/**
 * NestJS module that lists every project's limits.
 *
 * Imports the configuration and traced-projects modules rather than reimplementing
 * them, so the listing finds the same projects, skips the same exclusions, and
 * resolves limits through the one resolver a gate reads.
 */
@Module({
  controllers: [],
  exports: [LimitsService],
  imports: [ConfigurationModule, TracedProjectsModule],
  providers: [LimitsService],
})
export class LimitsModule {}
