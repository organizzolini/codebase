import { Module } from "@nestjs/common";

import { InertFactoriesModule } from "./modules/inert-factories/inert-factories.module";
import { TypescriptCompilerModule } from "./modules/typescript-compiler/typescript-compiler.module";
import { TypescriptLoaderService } from "./typescript-loader.service";

/** Provides the imports of a project's own files. */
@Module({
  controllers: [],
  exports: [TypescriptCompilerModule, TypescriptLoaderService],
  imports: [InertFactoriesModule, TypescriptCompilerModule],
  providers: [TypescriptLoaderService],
})
export class TypescriptLoaderModule {}
