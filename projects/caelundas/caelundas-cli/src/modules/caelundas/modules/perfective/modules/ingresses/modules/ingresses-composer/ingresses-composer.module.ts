import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";

import { IngressesComposerService } from "./ingresses-composer.service";

/**
 * NestJS module providing IngressesComposerService. Exports {@link IngressesComposerService}.
 */
@Module({
  controllers: [],
  exports: [IngressesComposerService],
  imports: [EphemerisModule],
  providers: [IngressesComposerService],
})
export class IngressesComposerModule {}
