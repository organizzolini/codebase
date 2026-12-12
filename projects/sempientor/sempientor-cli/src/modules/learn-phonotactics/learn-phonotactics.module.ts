import { Module } from "@nestjs/common";

import { SempientorLearnPhonotacticsModule } from "@codebase/sempientor-core";

import { LearnPhonotacticsCommand } from "./learn-phonotactics.command";

/**
 * Registers the `learn-phonotactics` command over the learner service, which
 * needs only the database.
 */
@Module({
  controllers: [],
  exports: [LearnPhonotacticsCommand],
  imports: [SempientorLearnPhonotacticsModule],
  providers: [LearnPhonotacticsCommand],
})
export class LearnPhonotacticsModule {}
