import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { DependenciesModule } from "../dependencies/dependencies.module";
import { ShellConfigurationModule } from "../shell-configuration/shell-configuration.module";
import { StepTimerModule } from "../software/modules/step-timer/step-timer.module";
import { SoftwareModule } from "../software/software.module";

import { EnvironmentFilesModule } from "./modules/environment-files/environment-files.module";
import { KubeconfigModule } from "./modules/kubeconfig/kubeconfig.module";
import { LocalServicesModule } from "./modules/local-services/local-services.module";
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
    ProcessesModule,
    RemoteCacheModule,
    ShellConfigurationModule,
    SoftwareModule,
    StepTimerModule,
  ],
  providers: [SetupCommand, SetupService],
})
export class SetupModule {}
