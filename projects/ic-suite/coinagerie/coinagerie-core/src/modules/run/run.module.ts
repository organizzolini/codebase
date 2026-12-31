import {
  DeliveryModule,
  JsonModule,
  MarkdownModule,
  ReconciliationModule,
} from "@coinagerie/output";
import { Module } from "@nestjs/common";

import { MeasurementModule } from "./modules/measurement/measurement.module";
import { RunService } from "./run.service";

/**
 * Provides the whole run behind the `coinagerie` command and the `measure`
 * executor: resolve the configuration, collect the words, then print, check,
 * or write the glossaries through the output layer.
 */
@Module({
  controllers: [],
  exports: [RunService],
  imports: [
    ReconciliationModule,
    DeliveryModule,
    JsonModule,
    MarkdownModule,
    MeasurementModule,
  ],
  providers: [RunService],
})
export class RunModule {}
