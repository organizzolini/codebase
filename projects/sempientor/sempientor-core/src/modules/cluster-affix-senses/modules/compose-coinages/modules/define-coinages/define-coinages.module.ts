import { Module } from "@nestjs/common";

import { GraphRunsModule } from "../../../../../graph-runs/graph-runs.module";
import { ModelModule } from "../../../../../model/model.module";

import { DefineCoinagesService } from "./define-coinages.service";

/**
 * Registers the definition writer over the model contract and the graph runs
 * that checkpoint it. The model binds to OpenRouter and reads its variables on
 * first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [DefineCoinagesService],
  imports: [GraphRunsModule, ModelModule],
  providers: [DefineCoinagesService],
})
export class DefineCoinagesModule {}
