import { Module } from "@nestjs/common";

import { SourceFilesModule } from "../../../discovery/modules/source-files/source-files.module";

import { JsonService } from "./json.service";

/**
 * TODO: Document the measureJson module.
 */
@Module({
  controllers: [],
  exports: [JsonService],
  imports: [SourceFilesModule],
  providers: [JsonService],
})
export class JsonModule {}
