import { Module } from "@nestjs/common";

import { LibrarySourcesModule } from "../library-sources/library-sources.module";

import { PerseusCommand } from "./perseus.command";

/**
 * TODO: Document the perseus module.
 */
@Module({
  controllers: [],
  exports: [PerseusCommand],
  imports: [LibrarySourcesModule],
  providers: [PerseusCommand],
})
export class PerseusModule {}
