import { Module } from "@nestjs/common";

import { TypescriptLoaderService } from "./typescript-loader.service";

/** Provides the imports of a project's own TypeScript files. */
@Module({
  controllers: [],
  exports: [TypescriptLoaderService],
  imports: [],
  providers: [TypescriptLoaderService],
})
export class TypescriptLoaderModule {}
