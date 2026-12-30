import { Module } from "@nestjs/common";

import { Attribute } from "@codebase/caelundas-db";
import {
  AnalyticalAnswersModule,
  GraphRepositoryModule,
} from "@codebase/persistence";

import { AttributesService } from "./attributes.service";
import { AttributeRowsModule } from "./modules/attribute-rows/attribute-rows.module";
import { NaturalOrderModule } from "./modules/natural-order/natural-order.module";

/**
 * Attributes module: the attribute graph read as an index, with their ranks and icons, and
 * as the rows the attributes query answers.
 */
@Module({
  controllers: [],
  exports: [NaturalOrderModule, AttributesService],
  imports: [
    AnalyticalAnswersModule,
    AttributeRowsModule,
    GraphRepositoryModule.forFeature([Attribute]),
    NaturalOrderModule,
  ],
  providers: [AttributesService],
})
export class AttributesModule {}
