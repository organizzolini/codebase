import { Module } from "@nestjs/common";

import { GroupPagesResolver } from "./group-pages.resolver";
import { GroupPagesReadModule } from "./modules/group-pages-read/group-pages-read.module";

/**
 * Group pages module: serves the `eventGroupPages` query, reading the group
 * tree one level at a time through `GroupPagesReadModule`.
 */
@Module({
  controllers: [],
  exports: [GroupPagesReadModule],
  imports: [GroupPagesReadModule],
  providers: [GroupPagesResolver],
})
export class GroupPagesModule {}
