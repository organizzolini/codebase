import { Module } from "@nestjs/common";

import { AffirmationGraphModule } from "@codebase/affirmancy-core";
import { LoggerModule } from "@codebase/observability";

import { PreflightModule } from "../preflight/preflight.module";
import { SubjectSelectionModule } from "../subject-selection/subject-selection.module";

import { GenerateCommand } from "./generate.command";

/**
 * Registers the `generate` command. The affirmation graph brings the database,
 * inference and research modules it runs on.
 */
@Module({
  controllers: [],
  exports: [GenerateCommand],
  imports: [
    AffirmationGraphModule,
    LoggerModule,
    PreflightModule,
    SubjectSelectionModule,
  ],
  providers: [GenerateCommand],
})
export class GenerateModule {}
