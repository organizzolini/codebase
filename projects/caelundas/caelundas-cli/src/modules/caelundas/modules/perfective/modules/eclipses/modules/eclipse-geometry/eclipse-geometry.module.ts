import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";

import { EclipseGeometryService } from "./eclipse-geometry.service";

/**
 * Eclipse geometry module: samples eclipse geometry and visibility values from ephemerides.
 */
@Module({
  controllers: [],
  exports: [EclipseGeometryService],
  imports: [EphemerisModule],
  providers: [EclipseGeometryService],
})
export class EclipseGeometryModule {}
