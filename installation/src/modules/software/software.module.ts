import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { SshSigningModule } from "../ssh-signing/ssh-signing.module";

import { SoftwareBrewModule } from "./modules/software-brew/software-brew.module";
import { SoftwareDatabaseModule } from "./modules/software-database/software-database.module";
import { SoftwareDockerModule } from "./modules/software-docker/software-docker.module";
import { SoftwareGpgModule } from "./modules/software-gpg/software-gpg.module";
import { SoftwareInfraModule } from "./modules/software-infra/software-infra.module";
import { SoftwareLinuxModule } from "./modules/software-linux/software-linux.module";
import { SoftwareNamedModule } from "./modules/software-named/software-named.module";
import { SoftwareOllamaModule } from "./modules/software-ollama/software-ollama.module";
import { SoftwarePythonModule } from "./modules/software-python/software-python.module";
import { SoftwareCommand } from "./software.command";
import { SoftwareService } from "./software.service";

/** Provides the command that installs the developer tools after Node. */
@Module({
  controllers: [],
  exports: [SoftwareCommand, SoftwareService],
  imports: [
    LoggerModule,
    ProcessesModule,
    SoftwareBrewModule,
    SoftwareDatabaseModule,
    SoftwareDockerModule,
    SoftwareGpgModule,
    SoftwareInfraModule,
    SoftwareLinuxModule,
    SoftwareNamedModule,
    SoftwareOllamaModule,
    SoftwarePythonModule,
    SshSigningModule,
  ],
  providers: [SoftwareCommand, SoftwareService],
})
export class SoftwareModule {}
