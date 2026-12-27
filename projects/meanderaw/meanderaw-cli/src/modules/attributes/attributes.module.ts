import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { CodeModule } from "@codebase/meanderaw-core";

import { AttributesService } from "./attributes.service";
import { AttributeContextModule } from "./modules/attribute-context/attribute-context.module";
import { AttributeExpressionsModule } from "./modules/attribute-expressions/attribute-expressions.module";
import { ConnectivityModule } from "./modules/path-utilities/modules/connectivity/connectivity.module";
import { EndUtilitiesModule } from "./modules/path-utilities/modules/end-utilities/end-utilities.module";
import { PathCountAttributesModule } from "./modules/path-utilities/modules/path-count-attributes/path-count-attributes.module";
import { ReversesAtItsTightestTurnAttributeModule } from "./modules/path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.module";
import { EmbeddedUCountAttributeModule } from "./modules/submatrix-utilities/modules/embedded-u-count-attribute/embedded-u-count-attribute.module";
import { LetterAttributesModule } from "./modules/submatrix-utilities/modules/letter-utilities/modules/letter-attributes/letter-attributes.module";
import { PointUtilitiesModule } from "./modules/submatrix-utilities/modules/point-utilities/point-utilities.module";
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
    EmbeddedUCountAttributeModule,
    EndUtilitiesModule,
    LetterAttributesModule,
    PathCountAttributesModule,
    PointUtilitiesModule,
    RectangleUtilitiesModule,
    ReversesAtItsTightestTurnAttributeModule,
    RunUtilitiesModule,
  ],
  imports: [
    AttributeContextModule,
    AttributeExpressionsModule,
    CodeModule,
    ConnectivityModule,
    DiscoveryModule,
    EmbeddedUCountAttributeModule,
    EndUtilitiesModule,
    LetterAttributesModule,
    PathCountAttributesModule,
    PointUtilitiesModule,
    RectangleUtilitiesModule,
    ReversesAtItsTightestTurnAttributeModule,
    RunUtilitiesModule,
  ],
  providers: [AttributesService],
})
export class AttributesModule {}
