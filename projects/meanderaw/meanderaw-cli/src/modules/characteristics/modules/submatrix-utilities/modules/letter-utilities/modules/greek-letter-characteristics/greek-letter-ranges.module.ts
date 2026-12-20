import { Module } from "@nestjs/common";

import { DeltaGreekLetterCharacteristicsModule } from "./modules/delta-greek-letter-characteristics/delta-greek-letter-characteristics.module";
import { LambdaGreekLetterCharacteristicsModule } from "./modules/lambda-greek-letter-characteristics/lambda-greek-letter-characteristics.module";
import { PhiGreekLetterCharacteristicsModule } from "./modules/phi-greek-letter-characteristics/phi-greek-letter-characteristics.module";
import { RhoGreekLetterCharacteristicsModule } from "./modules/rho-greek-letter-characteristics/rho-greek-letter-characteristics.module";

/**
 * Provides and exports every greek letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DeltaGreekLetterCharacteristicsModule,
    LambdaGreekLetterCharacteristicsModule,
    PhiGreekLetterCharacteristicsModule,
    RhoGreekLetterCharacteristicsModule,
  ],
  imports: [
    DeltaGreekLetterCharacteristicsModule,
    LambdaGreekLetterCharacteristicsModule,
    PhiGreekLetterCharacteristicsModule,
    RhoGreekLetterCharacteristicsModule,
  ],
  providers: [],
})
export class GreekLetterRangesModule {}
