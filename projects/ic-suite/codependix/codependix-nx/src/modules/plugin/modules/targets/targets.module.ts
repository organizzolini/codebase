import { ConfigurationModule } from "@codependix/input";
import { Module } from "@nestjs/common";

import { TargetsService } from "./targets.service";

/** Provides the targets inferred onto each project. */
@Module({
  controllers: [],
  exports: [TargetsService],
  imports: [ConfigurationModule],
  providers: [TargetsService],
})
export class TargetsModule {}
