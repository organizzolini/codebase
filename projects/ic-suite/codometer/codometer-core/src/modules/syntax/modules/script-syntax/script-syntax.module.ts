import { Module } from "@nestjs/common";

import { ScriptSyntaxService } from "./script-syntax.service";

/** Script syntax module: parses TypeScript and JavaScript source. */
@Module({
  controllers: [],
  exports: [ScriptSyntaxService],
  imports: [],
  providers: [ScriptSyntaxService],
})
export class ScriptSyntaxModule {}
