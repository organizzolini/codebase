import { Module } from "@nestjs/common";

import {
  SempientorClusterAffixSensesModule,
  SempientorDiffAffixSensesModule,
  SempientorInduceDefinitionsModule,
} from "@codebase/sempientor-core";

import { InduceCommand } from "./induce.command";

/**
 * Registers the `induce` command over the cluster, definition and diff
 * services, the middle of which binds the model to OpenRouter and reads its
 * variables on first use.
 */
@Module({
  controllers: [],
  exports: [InduceCommand],
  imports: [
    SempientorClusterAffixSensesModule,
    SempientorInduceDefinitionsModule,
    SempientorDiffAffixSensesModule,
  ],
  providers: [InduceCommand],
})
export class InduceModule {}
