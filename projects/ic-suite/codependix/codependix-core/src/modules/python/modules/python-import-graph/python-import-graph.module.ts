import { Module } from "@nestjs/common";

import { PythonProjectModule } from "../python-project/python-project.module";

import { PythonImportParserModule } from "./modules/python-import-parser/python-import-parser.module";
import { PythonImportGraphService } from "./python-import-graph.service";

/**
 * NestJS module that builds one Python project's file-level import graph.
 */
@Module({
  controllers: [],
  exports: [PythonImportGraphService],
  imports: [PythonImportParserModule, PythonProjectModule],
  providers: [PythonImportGraphService],
})
export class PythonImportGraphModule {}
