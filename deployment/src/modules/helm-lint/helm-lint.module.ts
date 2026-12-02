import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { HelmReleasesModule } from "../helm-releases/helm-releases.module";

import { HelmLintCommand } from "./helm-lint.command";
import { HelmLintService } from "./helm-lint.service";

/** Provides the command that lints every Helm release. */
@Module({
  controllers: [],
  exports: [HelmLintCommand, HelmLintService],
  imports: [HelmReleasesModule, LoggerModule, ProcessesModule],
  providers: [HelmLintCommand, HelmLintService],
})
export class HelmLintModule {}
