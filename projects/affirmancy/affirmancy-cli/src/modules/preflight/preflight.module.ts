import { Module } from "@nestjs/common";

import { ResearchModule } from "@codebase/affirmancy-core";

import { PreflightService } from "./preflight.service";

/**
 * Owns the checks a command makes before it creates a run, so a missing
 * setting or service fails at once instead of part way through.
 */
@Module({
  controllers: [],
  exports: [PreflightService],
  imports: [ResearchModule],
  providers: [PreflightService],
})
export class PreflightModule {}
