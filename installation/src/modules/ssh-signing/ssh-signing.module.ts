import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { ReporterModule } from "../reporter/reporter.module";

import { SshSigningService } from "./ssh-signing.service";

/** Makes SSH commit signatures verifiable on this machine. */
@Module({
  controllers: [],
  exports: [SshSigningService],
  imports: [LoggerModule, ProcessesModule, ReporterModule],
  providers: [SshSigningService],
})
export class SshSigningModule {}
