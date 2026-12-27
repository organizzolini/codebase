import { Module } from "@nestjs/common";

import { TypescriptImportGraphModule } from "./modules/typescript-import-graph/typescript-import-graph.module";
import { TypescriptLoaderModule } from "./modules/typescript-loader/typescript-loader.module";
import { TypescriptProjectModule } from "./modules/typescript-project/typescript-project.module";
import { TypescriptService } from "./typescript.service";

/**
 * Provides the `typescript` module's public surface, `TypescriptService`.
 *
 * The modules it imports stay internal
 * collaborators — not re-exported — so a consumer of this package reaches
 * every TypeScript capability through one facade.
 */
@Module({
  controllers: [],
  exports: [TypescriptService],
  imports: [
    TypescriptImportGraphModule,
    TypescriptLoaderModule,
    TypescriptProjectModule,
  ],
  providers: [TypescriptService],
})
export class TypescriptModule {}
