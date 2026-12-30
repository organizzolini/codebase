import { ConfigurationModule } from "@coinagerie/input";
import { Module } from "@nestjs/common";

import { IgnoredFilesModule } from "../ignored-files/ignored-files.module";

import { TargetsService } from "./targets.service";

/** Provides the inferred targets of one project. */
@Module({
  controllers: [],
  exports: [TargetsService],
  imports: [ConfigurationModule, IgnoredFilesModule],
  providers: [TargetsService],
})
export class TargetsModule {}
