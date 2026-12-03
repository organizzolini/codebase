import { Module } from "@nestjs/common";

import { AffirmationGraphModule } from "@codebase/affirmancy-core";
import { LoggerModule } from "@codebase/observability";

import { PreflightModule } from "../preflight/preflight.module";
import { SubjectSelectionModule } from "../subject-selection/subject-selection.module";

import { GenerateAffirmationsCommand } from "./generate-affirmations.command";

/**
 * Registers the `generate-affirmations` command. The affirmation graph brings the database,
 * inference and research modules it runs on.
 */
@Module({
  controllers: [],
  exports: [GenerateAffirmationsCommand],
  imports: [
    AffirmationGraphModule,
    LoggerModule,
    PreflightModule,
    SubjectSelectionModule,
  ],
  providers: [GenerateAffirmationsCommand],
})
export class GenerateAffirmationsModule {}
