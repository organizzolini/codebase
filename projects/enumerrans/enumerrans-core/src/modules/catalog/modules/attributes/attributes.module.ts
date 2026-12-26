import { Module } from "@nestjs/common";

import { AttributesService } from "./attributes.service";

/**
 * Holds the catalog's roots and attributes, exported from its `.constants` file.
 */
@Module({
  controllers: [],
  exports: [AttributesService],
  imports: [],
  providers: [AttributesService],
})
export class AttributesModule {}
