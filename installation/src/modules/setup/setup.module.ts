import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { DependenciesModule } from "../dependencies/dependencies.module";
import { EnvironmentFilesModule } from "../environment-files/environment-files.module";
import { LocalServicesModule } from "../local-services/local-services.module";
import { ProcessRunnerModule } from "../process-runner/process-runner.module";
import { ReporterModule } from "../reporter/reporter.module";
import { ShellConfigurationModule } from "../shell-configuration/shell-configuration.module";
import { SoftwareModule } from "../software/software.module";

import { KubeconfigModule } from "./modules/kubeconfig/kubeconfig.module";
import { RemoteCacheModule } from "./modules/remote-cache/remote-cache.module";
import { SetupCommand } from "./setup.command";
import { SetupService } from "./setup.service";

/** Provides the command that runs every setup step in order. */
@Module({
  controllers: [],
  exports: [SetupCommand, SetupService],
  imports: [
    DependenciesModule,
    EnvironmentFilesModule,
    LocalServicesModule,
    KubeconfigModule,
    LoggerModule,
    ProcessRunnerModule,
    RemoteCacheModule,
    ReporterModule,
    ShellConfigurationModule,
    SoftwareModule,
  ],
  providers: [SetupCommand, SetupService],
})
export class SetupModule {}
