import { Module } from "@nestjs/common";

import { TagsService } from "./tags.service";

/**
 * Holds the catalog's tag and OEIS sequence tables, exported from its `.constants` files.
 */
@Module({
  controllers: [],
  exports: [TagsService],
  imports: [],
  providers: [TagsService],
})
export class TagsModule {}
