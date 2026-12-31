import { Module } from "@nestjs/common";

import { SourceFilesModule } from "../../../discovery/modules/source-files/source-files.module";

import { YamlService } from "./yaml.service";

/**
 * NestJS module that provides YAML document analysis.
 */
@Module({
  controllers: [],
  exports: [YamlService],
  imports: [SourceFilesModule],
  providers: [YamlService],
})
export class YamlModule {}
