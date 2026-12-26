import { Module } from "@nestjs/common";

import {
  SempientorSelectReadingsModule,
  SempientorSemantModule,
} from "@codebase/sempientor-core";

import { SemantCommand } from "./semant.command";

/**
 * Registers the `semant` command over the semant service. The model binds to
 * OpenRouter and reads its variables on first use, never at boot.
 */
@Module({
  controllers: [],
  exports: [SemantCommand],
  imports: [SempientorSemantModule, SempientorSelectReadingsModule],
  providers: [SemantCommand],
})
export class SemantModule {}
