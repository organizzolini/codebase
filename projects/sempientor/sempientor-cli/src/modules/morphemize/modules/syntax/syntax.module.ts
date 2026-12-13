import { Module } from "@nestjs/common";

import { SempientorSyntaxModule } from "@codebase/sempientor-core";

import { SyntaxCommand } from "./syntax.command";

/**
 * Registers the `syntax` command over the syntax service. The models bind to
 * OpenRouter and read their variables on first use, never at boot.
 */
@Module({
  controllers: [],
  exports: [SyntaxCommand],
  imports: [SempientorSyntaxModule],
  providers: [SyntaxCommand],
})
export class SyntaxModule {}
