import { Module } from "@nestjs/common";

import { TypescriptProjectModule } from "../../../typescript-project/typescript-project.module";

import { TypescriptCompilerService } from "./typescript-compiler.service";

/** Provides the compilation and resolution of a project's own files. */
@Module({
  controllers: [],
  exports: [TypescriptCompilerService],
  imports: [TypescriptProjectModule],
  providers: [TypescriptCompilerService],
})
export class TypescriptCompilerModule {}
