import { ConfigurationModule } from "@coinagerie/input";
import { Module } from "@nestjs/common";

import { TargetsService } from "./targets.service";

/** Provides the inferred targets of one project. */
@Module({
  controllers: [],
  exports: [TargetsService],
  imports: [ConfigurationModule],
  providers: [TargetsService],
})
export class TargetsModule {}
