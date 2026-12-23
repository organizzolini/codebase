import { ReportsModule } from "@codometer/output";
import { Module } from "@nestjs/common";

import { BundleSizesService } from "./bundle-sizes.service";

/**
 * NestJS module that reads the bundle sizes builds reported.
 */
@Module({
  controllers: [],
  exports: [BundleSizesService],
  imports: [ReportsModule],
  providers: [BundleSizesService],
})
export class BundleSizesModule {}
