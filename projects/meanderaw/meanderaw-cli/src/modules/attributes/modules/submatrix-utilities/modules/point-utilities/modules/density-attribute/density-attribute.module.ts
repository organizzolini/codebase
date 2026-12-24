import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";
import { PointUtilitiesModule } from "../../point-utilities.module";

import { DensityAttributeService } from "./density-attribute.service";
import { DotCountAttributeService } from "./dot-count-attribute.service";
import { InkPointCountAttributeService } from "./ink-point-count-attribute.service";

/**
 * Provides and exports DensityAttributeService, DotCountAttributeService, InkPointCountAttributeService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DensityAttributeService,
    DotCountAttributeService,
    InkPointCountAttributeService,
  ],
  imports: [PointUtilitiesModule, SubmatrixUtilitiesModule],
  providers: [
    DensityAttributeService,
    DotCountAttributeService,
    InkPointCountAttributeService,
  ],
})
export class DensityAttributeModule {}
