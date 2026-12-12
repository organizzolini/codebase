import { Module } from "@nestjs/common";

import { SempientorEmbedSensesModule } from "@codebase/sempientor-core";

import { EmbedSensesCommand } from "./embed-senses.command";

/**
 * Registers the `embed-senses` command over the embed-senses service, whose
 * model binds to OpenRouter and reads its variables on first use.
 */
@Module({
  controllers: [],
  exports: [EmbedSensesCommand],
  imports: [SempientorEmbedSensesModule],
  providers: [EmbedSensesCommand],
})
export class EmbedSensesModule {}
