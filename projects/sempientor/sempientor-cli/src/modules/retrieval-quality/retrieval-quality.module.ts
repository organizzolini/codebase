import { Module } from "@nestjs/common";

import { SempientorRetrievalQualityModule } from "@codebase/sempientor-core";

import { RetrievalQualityCommand } from "./retrieval-quality.command";

/**
 * Registers the `retrieval-quality` command over the retrieval-quality
 * service, whose model binds to OpenRouter and reads its variables on first use.
 */
@Module({
  controllers: [],
  exports: [RetrievalQualityCommand],
  imports: [SempientorRetrievalQualityModule],
  providers: [RetrievalQualityCommand],
})
export class RetrievalQualityModule {}
