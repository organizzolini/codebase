import { Module } from "@nestjs/common";

import { YamlCommentsService } from "./yaml-comments.service";

/** YAML comments module: reads the YAML comments of a file. */
@Module({
  controllers: [],
  exports: [YamlCommentsService],
  imports: [],
  providers: [YamlCommentsService],
})
export class YamlCommentsModule {}
