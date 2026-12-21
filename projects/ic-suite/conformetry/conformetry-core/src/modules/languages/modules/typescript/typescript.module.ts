import { Module } from "@nestjs/common";

import { TypescriptCommentsModule } from "./modules/typescript-comments/typescript-comments.module";
import { TypescriptTreeModule } from "./modules/typescript-tree/typescript-tree.module";
import { TypescriptService } from "./typescript.service";

/**
 * Provides the TypeScript language validator.
 *
 * Split into node keying, tree walking, and comment comparison so each concern
 * stays independently testable — the same decomposition the previous
 * conformance tool used.
 */
@Module({
  controllers: [],
  exports: [TypescriptService],
  imports: [TypescriptCommentsModule, TypescriptTreeModule],
  providers: [TypescriptService],
})
export class TypescriptModule {}
