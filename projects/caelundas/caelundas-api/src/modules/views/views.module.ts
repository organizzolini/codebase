import { Module } from "@nestjs/common";

import { ViewsResolver } from "./views.resolver";
import { ViewsService } from "./views.service";

/**
 * Views module: the saved named queries the View strip offers, built from
 * their tag keys.
 */
@Module({
  controllers: [],
  exports: [ViewsService],
  imports: [],
  providers: [ViewsResolver, ViewsService],
})
export class ViewsModule {}
