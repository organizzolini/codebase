import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { SoftwareDockerService } from "./software-docker.service";

/** Provides the software docker installer. */
@Module({
  controllers: [],
  exports: [SoftwareDockerService],
  imports: [LoggerModule, ProcessesModule],
  providers: [SoftwareDockerService],
})
export class SoftwareDockerModule {}
