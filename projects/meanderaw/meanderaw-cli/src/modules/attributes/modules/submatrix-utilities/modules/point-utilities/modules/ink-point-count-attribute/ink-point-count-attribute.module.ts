import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";
import { PointUtilitiesModule } from "../../point-utilities.module";

import { DotCountAttributeService } from "./dot-count-attribute.service";
import { InkPointCountAttributeService } from "./ink-point-count-attribute.service";

/**
 * Provides and exports DotCountAttributeService, InkPointCountAttributeService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [DotCountAttributeService, InkPointCountAttributeService],
  imports: [PointUtilitiesModule, SubmatrixUtilitiesModule],
  providers: [DotCountAttributeService, InkPointCountAttributeService],
})
export class InkPointCountAttributeModule {}
