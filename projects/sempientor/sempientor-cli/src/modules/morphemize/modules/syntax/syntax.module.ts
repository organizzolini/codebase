import { Module } from "@nestjs/common";

import {
  SempientorRenderSyntaxModule,
  SempientorSyntaxModule,
} from "@codebase/sempientor-core";

import { SyntaxCommand } from "./syntax.command";

/**
 * Registers the `syntax` command over the syntax service. The models bind to
 * OpenRouter and read their variables on first use, never at boot.
 */
@Module({
  controllers: [],
  exports: [SyntaxCommand],
  imports: [SempientorSyntaxModule, SempientorRenderSyntaxModule],
  providers: [SyntaxCommand],
})
export class SyntaxModule {}
