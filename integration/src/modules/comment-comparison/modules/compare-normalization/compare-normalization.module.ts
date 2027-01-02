import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { CompareNormalizationCommand } from "./compare-normalization.command";
import { CompareNormalizationService } from "./compare-normalization.service";

/** Provides the command that compares the affected projects' normalization. */
@Module({
  controllers: [],
  exports: [CompareNormalizationCommand, CompareNormalizationService],
  imports: [LoggerModule, ProcessesModule],
  providers: [CompareNormalizationCommand, CompareNormalizationService],
})
export class CompareNormalizationModule {}
