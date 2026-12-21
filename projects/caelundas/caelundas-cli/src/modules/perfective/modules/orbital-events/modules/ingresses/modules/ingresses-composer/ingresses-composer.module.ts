import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";
import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import { IngressesComposerService } from "./ingresses-composer.service";

/**
 * NestJS module providing IngressesComposerService. Exports {@link IngressesComposerService}.
 */
@Module({
  controllers: [],
  exports: [IngressesComposerService],
  imports: [EphemerisConstantsModule, EphemerisModule],
  providers: [IngressesComposerService],
})
export class IngressesComposerModule {}
