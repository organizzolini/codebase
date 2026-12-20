import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { SoftwareHelmPluginsService } from "./software-helm-plugins.service";

/** Provides the software helm plugins installer. */
@Module({
  controllers: [],
  exports: [SoftwareHelmPluginsService],
  imports: [LoggerModule, ProcessesModule],
  providers: [SoftwareHelmPluginsService],
})
export class SoftwareHelmPluginsModule {}
