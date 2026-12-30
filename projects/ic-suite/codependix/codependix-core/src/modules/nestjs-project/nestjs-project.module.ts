import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { ProjectFilesModule } from "../project-files/project-files.module";

import { NestjsProjectService } from "./nestjs-project.service";

/** Provides NestJS project discovery and container exploration. */
@Module({
  controllers: [],
  exports: [NestjsProjectService],
  imports: [LoggerModule, ProjectFilesModule],
  providers: [NestjsProjectService],
})
export class NestjsProjectModule {}
