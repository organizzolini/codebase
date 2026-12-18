import { Module } from "@nestjs/common";

import { GreekLetterCharacteristicsModule } from "../../greek-letter-characteristics.module";

import { DeltaGreekLetterCharacteristicsService } from "./delta-greek-letter-characteristics.service";
import { KappaGreekLetterCharacteristicsService } from "./kappa-greek-letter-characteristics.service";

/**
 * Provides and exports DeltaGreekLetterCharacteristicsService, KappaGreekLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DeltaGreekLetterCharacteristicsService,
    KappaGreekLetterCharacteristicsService,
  ],
  imports: [GreekLetterCharacteristicsModule],
  providers: [
    DeltaGreekLetterCharacteristicsService,
    KappaGreekLetterCharacteristicsService,
  ],
})
export class DeltaGreekLetterCharacteristicsModule {}
