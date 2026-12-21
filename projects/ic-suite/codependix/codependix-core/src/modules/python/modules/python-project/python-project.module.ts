import { Module } from "@nestjs/common";

import { PythonProjectService } from "./python-project.service";

/**
 * NestJS module that discovers the workspace's Python projects and lists each one's source files.
 */
@Module({
  controllers: [],
  exports: [PythonProjectService],
  imports: [],
  providers: [PythonProjectService],
})
export class PythonProjectModule {}
