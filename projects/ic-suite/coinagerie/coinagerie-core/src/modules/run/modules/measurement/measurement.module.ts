import { ConfigurationModule } from "@coinagerie/input";
import { DeliveryModule } from "@coinagerie/output";
import { Module } from "@nestjs/common";

import { ProjectMovesModule } from "@codebase/processes";

import { DiscoveryModule } from "../../../vocabulary/modules/discovery/discovery.module";
import { VocabularyModule } from "../../../vocabulary/vocabulary.module";

import { MeasurementService } from "./measurement.service";

/**
 * Measurement module: reads the words each project uses, and their definitions.
 */
@Module({
  controllers: [],
  exports: [MeasurementService],
  imports: [
    ConfigurationModule,
    DeliveryModule,
    DiscoveryModule,
    ProjectMovesModule,
    VocabularyModule,
  ],
  providers: [MeasurementService],
})
export class MeasurementModule {}
