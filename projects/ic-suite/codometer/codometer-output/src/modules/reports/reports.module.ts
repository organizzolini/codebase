import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { ReportsService } from "./reports.service";

/**
 * Finds codometer's reports on disk and reads them.
 *
 * Imports `LoggerModule` itself, since this library has no root module.
 * `LoggerModule` is `@Global()`, so `LoggerService` resolves wherever this
 * module is used.
 */
@Module({
  controllers: [],
  exports: [ReportsService],
  imports: [LoggerModule],
  providers: [ReportsService],
})
export class ReportsModule {}
