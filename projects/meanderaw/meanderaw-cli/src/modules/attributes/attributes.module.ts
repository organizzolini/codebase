import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { CodeModule } from "@codebase/meanderaw-core";

import { AttributesService } from "./attributes.service";
import { AttributeContextModule } from "./modules/attribute-context/attribute-context.module";
import { AttributeExpressionsModule } from "./modules/attribute-expressions/attribute-expressions.module";
import { BettiNumber0CountAttributeModule } from "./modules/path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.module";
import { EndUtilitiesModule } from "./modules/path-utilities/modules/end-utilities/end-utilities.module";
import { InflectionCountAttributeModule } from "./modules/path-utilities/modules/inflection-count-attribute/inflection-count-attribute.module";
import { TileCrossingComponentDeltaCountAttributeModule } from "./modules/path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-component-delta-count-attribute.module";
import { CrossCountAttributeModule } from "./modules/submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.module";
import { EmbeddedUCountAttributeModule } from "./modules/submatrix-utilities/modules/embedded-u-count-attribute/embedded-u-count-attribute.module";
import { LetterAttributesModule } from "./modules/submatrix-utilities/modules/letter-utilities/letter-attributes.module";
import { NorthEastCornerCountAttributeModule } from "./modules/submatrix-utilities/modules/north-east-corner-count-attribute/north-east-corner-count-attribute.module";
import { NorthForkCountAttributeModule } from "./modules/submatrix-utilities/modules/north-fork-count-attribute/north-fork-count-attribute.module";
import { PointAttributesModule } from "./modules/submatrix-utilities/modules/point-utilities/point-attributes.module";
import { RectangleUtilitiesModule } from "./modules/submatrix-utilities/modules/rectangle-utilities/rectangle-utilities.module";
import { RunUtilitiesModule } from "./modules/submatrix-utilities/modules/run-utilities/run-utilities.module";

/**
 * Computes Attributes from a Code alone, with no grid, SVG, filesystem or database.
 * `DrawRecordService` uses it to fill a row's Attributes from its reading.
 *
 * Evaluators live in category group modules, which this module re-exports.
 * `AttributesService` discovers them through `DiscoveryModule`.
 */
@Module({
  controllers: [],
  exports: [
    AttributeContextModule,
    AttributeExpressionsModule,
    AttributesService,
    NorthEastCornerCountAttributeModule,
    CrossCountAttributeModule,
    EmbeddedUCountAttributeModule,
    EndUtilitiesModule,
    NorthForkCountAttributeModule,
    LetterAttributesModule,
    PointAttributesModule,
    RectangleUtilitiesModule,
    RunUtilitiesModule,
    TileCrossingComponentDeltaCountAttributeModule,
    BettiNumber0CountAttributeModule,
    InflectionCountAttributeModule,
  ],
  imports: [
    AttributeContextModule,
    AttributeExpressionsModule,
    CodeModule,
    NorthEastCornerCountAttributeModule,
    CrossCountAttributeModule,
    DiscoveryModule,
    EmbeddedUCountAttributeModule,
    EndUtilitiesModule,
    NorthForkCountAttributeModule,
    LetterAttributesModule,
    PointAttributesModule,
    RectangleUtilitiesModule,
    RunUtilitiesModule,
    TileCrossingComponentDeltaCountAttributeModule,
    BettiNumber0CountAttributeModule,
    InflectionCountAttributeModule,
  ],
  providers: [AttributesService],
})
export class AttributesModule {}
