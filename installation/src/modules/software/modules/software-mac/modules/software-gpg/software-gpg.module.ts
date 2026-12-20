import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { SoftwareGpgService } from "./software-gpg.service";

/** Provides the software gpg installer. */
@Module({
  controllers: [],
  exports: [SoftwareGpgService],
  imports: [LoggerModule, ProcessesModule],
  providers: [SoftwareGpgService],
})
export class SoftwareGpgModule {}
