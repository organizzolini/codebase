import { Module } from "@nestjs/common";

import { SempientorEmbedSensesModule } from "@codebase/sempientor-core";

import { EmbedCommand } from "./embed.command";

/**
 * Registers the `embed` command over the embed-senses service, whose
 * model binds to OpenRouter and reads its variables on first use.
 */
@Module({
  controllers: [],
  exports: [EmbedCommand],
  imports: [SempientorEmbedSensesModule],
  providers: [EmbedCommand],
})
export class EmbedModule {}
