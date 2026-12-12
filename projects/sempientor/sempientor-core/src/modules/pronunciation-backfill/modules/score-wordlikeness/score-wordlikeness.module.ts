import { Module } from "@nestjs/common";

import { ScoreWordlikenessService } from "./score-wordlikeness.service";

/**
 * Registers the model loader, which reads the learned phonotactic probabilities,
 * so it needs only the database.
 */
@Module({
  controllers: [],
  exports: [ScoreWordlikenessService],
  imports: [],
  providers: [ScoreWordlikenessService],
})
export class ScoreWordlikenessModule {}
