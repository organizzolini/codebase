import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { ReporterModule } from "../../../reporter/reporter.module";

import { KubeconfigCommand } from "./kubeconfig.command";
import { KubeconfigService } from "./kubeconfig.service";

/** Provides the command that downloads the cluster's kubeconfig into `.kube/config`. */
@Module({
  controllers: [],
  exports: [KubeconfigCommand, KubeconfigService],
  imports: [LoggerModule, ProcessesModule, ReporterModule],
  providers: [KubeconfigCommand, KubeconfigService],
})
export class KubeconfigModule {}
