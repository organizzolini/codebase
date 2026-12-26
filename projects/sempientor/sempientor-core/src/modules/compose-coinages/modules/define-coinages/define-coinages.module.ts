import { Module } from "@nestjs/common";

import { GraphRunsModule } from "@codebase/inference";

import { ModelModule } from "../../../model/model.module";

import { DefineCoinagesService } from "./define-coinages.service";
import { DescribePartsModule } from "./modules/describe-parts/describe-parts.module";

/**
 * Registers the definition writer over the model contract and the graph runs
 * that checkpoint it. The model binds to OpenRouter and reads its variables on
 * first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [DefineCoinagesService],
  imports: [GraphRunsModule, ModelModule, DescribePartsModule],
  providers: [DefineCoinagesService],
})
export class DefineCoinagesModule {}
