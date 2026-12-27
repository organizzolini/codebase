import { Module } from "@nestjs/common";

import { TypescriptImportGraphModule } from "./modules/typescript-import-graph/typescript-import-graph.module";
import { TypescriptProjectModule } from "./modules/typescript-project/typescript-project.module";
import { TypescriptService } from "./typescript.service";

/**
 * Provides the `typescript` module's public surface, `TypescriptService`.
 *
 * `TypescriptProjectModule` and `TypescriptImportGraphModule` stay internal
 * collaborators — not re-exported — so a consumer of this package reaches
 * every TypeScript capability through one facade.
 */
@Module({
  controllers: [],
  exports: [TypescriptService],
  imports: [TypescriptImportGraphModule, TypescriptProjectModule],
  providers: [TypescriptService],
})
export class TypescriptModule {}
