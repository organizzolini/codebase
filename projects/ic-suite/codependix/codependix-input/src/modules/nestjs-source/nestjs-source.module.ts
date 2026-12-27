import { Module } from "@nestjs/common";

import { ProjectFilesModule } from "../project-files/project-files.module";

import { NestjsSourceService } from "./nestjs-source.service";

/** Provides what a project's files say of its NestJS modules, unloaded. */
@Module({
  controllers: [],
  exports: [NestjsSourceService],
  imports: [ProjectFilesModule],
  providers: [NestjsSourceService],
})
export class NestjsSourceModule {}
