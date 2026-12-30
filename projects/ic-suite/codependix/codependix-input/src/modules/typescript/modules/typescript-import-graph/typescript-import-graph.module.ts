import { Module } from "@nestjs/common";

import { ProjectFilesModule } from "../../../project-files/project-files.module";
import { TypescriptProjectModule } from "../typescript-project/typescript-project.module";

import { TypescriptImportGraphService } from "./typescript-import-graph.service";

/**
 * NestJS module that builds one TypeScript project's file-level import graph.
 */
@Module({
  controllers: [],
  exports: [TypescriptImportGraphService],
  imports: [ProjectFilesModule, TypescriptProjectModule],
  providers: [TypescriptImportGraphService],
})
export class TypescriptImportGraphModule {}
