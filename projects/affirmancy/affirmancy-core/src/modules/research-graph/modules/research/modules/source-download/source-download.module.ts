import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SourceDownloadService } from "./source-download.service";

/**
 * Owns downloading a page for research: a timeout, a user agent, a size cap,
 * and skipping bot-challenge and empty pages with a logged warning.
 */
@Module({
  controllers: [],
  exports: [SourceDownloadService],
  imports: [LoggerModule],
  providers: [SourceDownloadService],
})
export class SourceDownloadModule {}
