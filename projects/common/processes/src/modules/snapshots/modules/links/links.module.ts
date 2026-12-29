import { Module } from "@nestjs/common";

import { LinksService } from "./links.service";

/**
 * Links module: gives a snapshot the packages its checkout installed.
 */
@Module({
  controllers: [],
  exports: [LinksService],
  imports: [],
  providers: [LinksService],
})
export class LinksModule {}
