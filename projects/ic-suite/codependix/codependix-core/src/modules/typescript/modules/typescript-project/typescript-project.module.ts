import { Module } from "@nestjs/common";

import { TypescriptProjectService } from "./typescript-project.service";

/**
 * NestJS module that discovers the workspace's TypeScript projects and builds a `ts.Program` for each one.
 */
@Module({
  controllers: [],
  exports: [TypescriptProjectService],
  imports: [],
  providers: [TypescriptProjectService],
})
export class TypescriptProjectModule {}
