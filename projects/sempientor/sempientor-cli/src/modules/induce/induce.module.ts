import { Module } from "@nestjs/common";

import {
  SempientorDiffAffixSensesModule,
  SempientorInduceDefinitionsModule,
} from "@codebase/sempientor-core";

import { InduceCommand } from "./induce.command";

/**
 * Registers the `induce` command over the definition and diff services, the
 * first of which clusters, binds the model to OpenRouter and reads its
 * variables on first use.
 */
@Module({
  controllers: [],
  exports: [InduceCommand],
  imports: [SempientorInduceDefinitionsModule, SempientorDiffAffixSensesModule],
  providers: [InduceCommand],
})
export class InduceModule {}
