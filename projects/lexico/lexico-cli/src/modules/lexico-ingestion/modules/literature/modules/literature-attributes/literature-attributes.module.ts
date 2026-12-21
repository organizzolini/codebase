import { Module } from "@nestjs/common";

import { LiteratureAttributesService } from "./literature-attributes.service";

/** Provides the attributes of ingested literature. */
@Module({
  controllers: [],
  exports: [LiteratureAttributesService],
  imports: [],
  providers: [LiteratureAttributesService],
})
export class LiteratureAttributesModule {}
