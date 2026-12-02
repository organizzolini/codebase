import { Module } from "@nestjs/common";

import { SemanticGraphModule } from "@codebase/affirmancy-core";
import { LoggerModule } from "@codebase/observability";

import { PreflightModule } from "../preflight/preflight.module";
import { SubjectSelectionModule } from "../subject-selection/subject-selection.module";

import { SemanticsCommand } from "./semantics.command";

/**
 * Registers the `semantics` command. The semantic graph brings the database,
 * inference and research modules it runs on.
 */
@Module({
  controllers: [],
  exports: [SemanticsCommand],
  imports: [
    LoggerModule,
    PreflightModule,
    SemanticGraphModule,
    SubjectSelectionModule,
  ],
  providers: [SemanticsCommand],
})
export class SemanticsModule {}
