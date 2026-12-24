import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";
import { LoggerModule } from "@codebase/observability";

import { TagsModule } from "../../../tags/tags.module";

import { PatternsCommand } from "./patterns.command";
import { PatternsService } from "./patterns.service";

/**
 * Registers the `patterns` command, and the step for the end of a draw.
 */
@Module({
  controllers: [],
  exports: [PatternsCommand, PatternsService],
  imports: [LoggerModule, MeanderawDatabaseModule, TagsModule],
  providers: [PatternsCommand, PatternsService],
})
export class PatternsModule {}
