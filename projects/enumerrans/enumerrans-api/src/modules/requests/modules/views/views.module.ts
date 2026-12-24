import { Module } from "@nestjs/common";

import { ViewsService } from "./views.service";

/**
 * Views module: the preset named queries, kept as code constants.
 */
@Module({
  controllers: [],
  exports: [ViewsService],
  imports: [],
  providers: [ViewsService],
})
export class ViewsModule {}
