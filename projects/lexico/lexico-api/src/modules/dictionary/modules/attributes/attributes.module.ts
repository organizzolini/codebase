import { Module } from "@nestjs/common";

import { AttributesResolver } from "./attributes.resolver";
import { AttributesService } from "./attributes.service";

/**
 * Attributes module: everything a dictionary query can name.
 */
@Module({
  controllers: [],
  exports: [AttributesService],
  imports: [],
  providers: [AttributesResolver, AttributesService],
})
export class AttributesModule {}
