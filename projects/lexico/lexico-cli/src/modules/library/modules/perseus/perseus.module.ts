import { Module } from "@nestjs/common";

import { TeiSourcesModule } from "../tei-sources/tei-sources.module";

import { PerseusCommand } from "./perseus.command";

/**
 * Downloads the Perseus texts.
 */
@Module({
  controllers: [],
  exports: [PerseusCommand],
  imports: [TeiSourcesModule],
  providers: [PerseusCommand],
})
export class PerseusModule {}
