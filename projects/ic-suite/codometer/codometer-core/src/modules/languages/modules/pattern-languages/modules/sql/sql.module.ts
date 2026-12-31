import { Module } from "@nestjs/common";

import { SourceFilesModule } from "../../../../../discovery/modules/source-files/source-files.module";

import { SqlService } from "./sql.service";

/**
 * NestJS module that provides Sql source analysis.
 */
@Module({
  controllers: [],
  exports: [SqlService],
  imports: [SourceFilesModule],
  providers: [SqlService],
})
export class SqlModule {}
