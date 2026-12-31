import { Module } from "@nestjs/common";

import { SourceFilesModule } from "../../../../../discovery/modules/source-files/source-files.module";

import { TomlService } from "./toml.service";

/**
 * NestJS module that provides Toml source analysis.
 */
@Module({
  controllers: [],
  exports: [TomlService],
  imports: [SourceFilesModule],
  providers: [TomlService],
})
export class TomlModule {}
