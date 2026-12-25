import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { AttributePathsModule } from "../attribute-paths/attribute-paths.module";

import { AttributesService } from "./attributes.service";
import { AttributeMetadataModule } from "./modules/attribute-metadata/attribute-metadata.module";

/**
 * Resolves the raw tag strings detectors attach to events into fields and
 * values of the stored attributes. Exports {@link AttributesService}.
 */
@Module({
  controllers: [],
  exports: [AttributesService],
  imports: [
    CaelundasDatabaseModule,
    AttributeMetadataModule,
    AttributePathsModule,
  ],
  providers: [AttributesService],
})
export class AttributesModule {}
