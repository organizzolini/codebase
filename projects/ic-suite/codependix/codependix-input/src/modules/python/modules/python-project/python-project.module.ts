import { Module } from "@nestjs/common";

import { ProjectFilesModule } from "../../../project-files/project-files.module";

import { PythonProjectService } from "./python-project.service";

/**
 * NestJS module that discovers the workspace's Python projects and lists each one's source files.
 */
@Module({
  controllers: [],
  exports: [PythonProjectService],
  imports: [ProjectFilesModule],
  providers: [PythonProjectService],
})
export class PythonProjectModule {}
