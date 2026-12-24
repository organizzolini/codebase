import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { TagsModule } from "../../../tags/tags.module";

import { PatternsCommand } from "./patterns.command";
import { PatternsService } from "./patterns.service";

/**
 * Registers the `patterns` command, and the step for the end of a draw.
 */
@Module({
  controllers: [],
  exports: [PatternsCommand, PatternsService],
  imports: [MeanderawDatabaseModule, TagsModule],
  providers: [PatternsCommand, PatternsService],
})
export class PatternsModule {}
