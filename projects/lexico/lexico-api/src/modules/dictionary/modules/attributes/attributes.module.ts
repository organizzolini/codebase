import { Module } from "@nestjs/common";

import { QueryErrorsModule } from "../../../queries/modules/query-errors/query-errors.module";

import { AttributesResolver } from "./attributes.resolver";
import { AttributesService } from "./attributes.service";

/**
 * Attributes module: everything a dictionary query can name.
 */
@Module({
  controllers: [],
  exports: [AttributesService],
  imports: [QueryErrorsModule],
  providers: [AttributesResolver, AttributesService],
})
export class AttributesModule {}
