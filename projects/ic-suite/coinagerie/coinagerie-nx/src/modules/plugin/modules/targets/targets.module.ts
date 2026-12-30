import { ConfigurationModule } from "@coinagerie/input";
import { Module } from "@nestjs/common";

import {
  ConfigurationSourcesModule,
  TaskOutputsModule,
} from "@codebase/processes";

import { TargetsService } from "./targets.service";

/** Provides the inferred targets of one project. */
@Module({
  controllers: [],
  exports: [TargetsService],
  imports: [ConfigurationModule, ConfigurationSourcesModule, TaskOutputsModule],
  providers: [TargetsService],
})
export class TargetsModule {}
