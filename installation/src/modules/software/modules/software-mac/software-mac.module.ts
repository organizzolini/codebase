import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SoftwareDatabaseModule } from "../software-database/software-database.module";
import { SoftwareNamedModule } from "../software-named/software-named.module";
import { SoftwarePythonModule } from "../software-python/software-python.module";

import { SoftwareDockerModule } from "./modules/software-docker/software-docker.module";
import { SoftwareGpgModule } from "./modules/software-gpg/software-gpg.module";
import { SoftwareInfraModule } from "./modules/software-infra/software-infra.module";
import { SoftwareOllamaModule } from "./modules/software-ollama/software-ollama.module";
import { SoftwareMacService } from "./software-mac.service";

/** Provides the macOS Homebrew developer-tool installer. */
@Module({
  controllers: [],
  exports: [SoftwareMacService],
  imports: [
    LoggerModule,
    SoftwareDatabaseModule,
    SoftwareDockerModule,
    SoftwareGpgModule,
    SoftwareInfraModule,
    SoftwareNamedModule,
    SoftwareOllamaModule,
    SoftwarePythonModule,
  ],
  providers: [SoftwareMacService],
})
export class SoftwareMacModule {}
