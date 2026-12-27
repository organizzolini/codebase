import { ProjectFilesModule } from "@codependix/input";
import { Module } from "@nestjs/common";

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
