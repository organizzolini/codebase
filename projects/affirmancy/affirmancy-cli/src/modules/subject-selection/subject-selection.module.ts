import { Module } from "@nestjs/common";

import { DatabaseModule } from "@codebase/affirmancy-db";
import { LoggerModule } from "@codebase/observability";

import { SubjectSelectionService } from "./subject-selection.service";

/**
 * Owns the subject flags every generating command shares: it turns category
 * and subject slugs into the subjects they name.
 */
@Module({
  controllers: [],
  exports: [SubjectSelectionService],
  imports: [DatabaseModule, LoggerModule],
  providers: [SubjectSelectionService],
})
export class SubjectSelectionModule {}
