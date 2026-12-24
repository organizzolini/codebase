import { Module } from "@nestjs/common";

import { HclSyntaxModule } from "./modules/hcl-syntax/hcl-syntax.module";
import { ScriptSyntaxModule } from "./modules/script-syntax/script-syntax.module";
import { SyntaxService } from "./syntax.service";

/**
 * Syntax module: turns source text into the trees codometer reads.
 */
@Module({
  controllers: [],
  exports: [SyntaxService],
  imports: [HclSyntaxModule, ScriptSyntaxModule],
  providers: [SyntaxService],
})
export class SyntaxModule {}
