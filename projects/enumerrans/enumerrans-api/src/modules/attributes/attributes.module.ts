import { Module } from "@nestjs/common";

import { ViewsModule } from "../requests/modules/views/views.module";

import { AttributesResolver } from "./attributes.resolver";
import { AttributesService } from "./attributes.service";

/**
 * Attributes module: everything a query can name, as the `attributes` and
 * `catalog` queries answer it.
 */
@Module({
  controllers: [],
  exports: [AttributesService],
  imports: [ViewsModule],
  providers: [AttributesResolver, AttributesService],
})
export class AttributesModule {}
