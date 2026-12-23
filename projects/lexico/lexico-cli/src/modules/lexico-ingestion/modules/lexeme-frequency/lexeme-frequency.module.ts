import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { LexemeFrequencyService } from "./lexeme-frequency.service";

/**
 * Provides the lemma frequency recount that imports and clears run.
 */
@Module({
  controllers: [],
  exports: [LexemeFrequencyService],
  imports: [LoggerModule],
  providers: [LexemeFrequencyService],
})
export class LexemeFrequencyModule {}
