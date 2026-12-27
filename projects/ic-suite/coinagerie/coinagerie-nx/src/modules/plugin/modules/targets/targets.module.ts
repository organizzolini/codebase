import { ConfigurationModule } from "@coinagerie/input";
import { Module } from "@nestjs/common";

import { TaskOutputsModule } from "@codebase/processes";

import { TargetsService } from "./targets.service";

/** Provides the inferred targets of one project. */
@Module({
  controllers: [],
  exports: [TargetsService],
  imports: [ConfigurationModule, TaskOutputsModule],
  providers: [TargetsService],
})
export class TargetsModule {}
