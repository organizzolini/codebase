import { Module } from "@nestjs/common";

import { EclipseGeometryModule } from "../eclipse-geometry/eclipse-geometry.module";

import { EclipseClassificationService } from "./eclipse-classification.service";

/**
 * Eclipse classification module: classifies eclipses by type and finds greatest eclipse, from the geocentric Sun–Moon geometry {@link EclipseGeometryService} samples.
 */
@Module({
  controllers: [],
  exports: [EclipseClassificationService],
  imports: [EclipseGeometryModule],
  providers: [EclipseClassificationService],
})
export class EclipseClassificationModule {}
