import { Module } from "@nestjs/common";

import { BoundarySearchModule } from "../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { EphemerisConstantsModule } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import { IngressesService } from "./ingresses.service";
import { IngressStaysModule } from "./modules/ingress-stays/ingress-stays.module";
import { IngressesComposerModule } from "./modules/ingresses-composer/ingresses-composer.module";
import { SignTransitsModule } from "./modules/sign-transits/sign-transits.module";

/**
 * NestJS module for zodiacal ingress event detection.
 * Exports {@link IngressesService} which identifies when celestial bodies enter new
 * zodiac signs, decans, or reach their sign peak longitude, and the stays between.
 */
@Module({
  controllers: [],
  exports: [IngressesService],
  imports: [
    EphemerisConstantsModule,
    SignTransitsModule,
    IngressesComposerModule,
    IngressStaysModule,
    BoundarySearchModule,
    EphemerisModule,
  ],
  providers: [IngressesService],
})
export class IngressesModule {}
