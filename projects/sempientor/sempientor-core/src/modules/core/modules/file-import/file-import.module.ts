import { Module } from "@nestjs/common";

import { GraphRunsModule } from "@codebase/inference";
import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { FileImportService } from "./file-import.service";

/**
 * Registers the file import service, which reads files through the graph runs
 * module and writes to the database.
 */
@Module({
  controllers: [],
  exports: [FileImportService],
  imports: [GraphRunsModule, SempientorDatabaseModule],
  providers: [FileImportService],
})
export class FileImportModule {}
