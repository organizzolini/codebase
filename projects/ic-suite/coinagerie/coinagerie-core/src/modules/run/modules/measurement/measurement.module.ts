import { ConfigurationModule } from "@coinagerie/input";
import { Module } from "@nestjs/common";

import { VocabularyModule } from "../../../vocabulary/vocabulary.module";

import { MeasurementService } from "./measurement.service";

/**
 * Measurement module: reads the words each project uses.
 */
@Module({
  controllers: [],
  exports: [MeasurementService],
  imports: [ConfigurationModule, VocabularyModule],
  providers: [MeasurementService],
})
export class MeasurementModule {}
