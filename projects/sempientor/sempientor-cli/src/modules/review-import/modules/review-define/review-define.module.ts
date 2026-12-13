import { Module } from "@nestjs/common";

import { SempientorDefineCoinagesModule } from "@codebase/sempientor-core";

import { ReviewDefineCommand } from "./review-define.command";

/**
 * Registers the `review-define` command over the definition writer, whose
 * model binds to OpenRouter and reads its variables on first use.
 */
@Module({
  controllers: [],
  exports: [ReviewDefineCommand],
  imports: [SempientorDefineCoinagesModule],
  providers: [ReviewDefineCommand],
})
export class ReviewDefineModule {}
