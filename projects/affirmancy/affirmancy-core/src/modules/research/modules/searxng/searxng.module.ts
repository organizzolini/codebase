import { Module } from "@nestjs/common";

import { SearxngService } from "./searxng.service";

/**
 * Owns the SearxNG client: the startup check that names the command that
 * starts it, and the search that returns twelve results per query.
 */
@Module({
  controllers: [],
  exports: [SearxngService],
  imports: [],
  providers: [SearxngService],
})
export class SearxngModule {}
