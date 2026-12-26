import { Module } from "@nestjs/common";

import {
  AffirmationGraphModule,
  PromptModule,
} from "@codebase/affirmancy-core";
import { LoggerModule } from "@codebase/observability";

import { InputModule } from "../input/input.module";
import { PreflightModule } from "../preflight/preflight.module";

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
    InputModule,
    PromptModule,
  ],
  providers: [GenerateAffirmationsCommand],
})
export class GenerateAffirmationsModule {}
