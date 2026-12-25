import { Module } from "@nestjs/common";

import { AttributesResolver } from "./attributes.resolver";
import { AttributesService } from "./attributes.service";

/**
 * Attributes module: everything a query can name, as the `attributes` query
 * answers it.
 */
@Module({
  controllers: [],
  exports: [AttributesService],
  imports: [],
  providers: [AttributesResolver, AttributesService],
})
export class AttributesModule {}
