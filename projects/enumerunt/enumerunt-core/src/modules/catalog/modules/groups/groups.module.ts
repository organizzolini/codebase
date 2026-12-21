import { Module } from "@nestjs/common";

import { GroupsService } from "./groups.service";

/**
 * Holds the catalog's group and field tables, exported from its `.constants` files.
 */
@Module({
  controllers: [],
  exports: [GroupsService],
  imports: [],
  providers: [GroupsService],
})
export class GroupsModule {}
