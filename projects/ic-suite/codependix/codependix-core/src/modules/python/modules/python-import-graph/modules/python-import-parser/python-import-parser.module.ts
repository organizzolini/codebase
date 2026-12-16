import { Module } from "@nestjs/common";

import { PythonImportParserService } from "./python-import-parser.service";

/**
 * NestJS module that reads the imports out of one Python source file.
 */
@Module({
  controllers: [],
  exports: [PythonImportParserService],
  imports: [],
  providers: [PythonImportParserService],
})
export class PythonImportParserModule {}
