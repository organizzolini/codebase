import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { SshSigningModule } from "../ssh-signing/ssh-signing.module";

import { SoftwareLinuxModule } from "./modules/software-linux/software-linux.module";
import { SoftwareMacModule } from "./modules/software-mac/software-mac.module";
import { SoftwareNamedModule } from "./modules/software-named/software-named.module";
import { SoftwareCommand } from "./software.command";
import { SoftwareService } from "./software.service";

/** Provides the command that installs the developer tools after Node. */
@Module({
  controllers: [],
  exports: [SoftwareCommand, SoftwareService],
  imports: [
    LoggerModule,
    ProcessesModule,
    SoftwareLinuxModule,
    SoftwareMacModule,
    SoftwareNamedModule,
    SshSigningModule,
  ],
  providers: [SoftwareCommand, SoftwareService],
})
export class SoftwareModule {}
