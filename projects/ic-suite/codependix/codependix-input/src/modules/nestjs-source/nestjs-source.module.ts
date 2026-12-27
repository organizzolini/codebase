import { Module } from "@nestjs/common";

import { ProjectFilesModule } from "../project-files/project-files.module";
import { TypescriptModule } from "../typescript/typescript.module";

import { ModuleDeclarationsModule } from "./modules/module-declarations/module-declarations.module";
import { NestjsSourceService } from "./nestjs-source.service";

/** Provides what a project's files say of its NestJS modules, unloaded. */
@Module({
  controllers: [],
  exports: [NestjsSourceService],
  imports: [ModuleDeclarationsModule, ProjectFilesModule, TypescriptModule],
  providers: [NestjsSourceService],
})
export class NestjsSourceModule {}
