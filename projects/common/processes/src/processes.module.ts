import { Module } from "@nestjs/common";

import { ExecutionModule } from "./modules/execution/execution.module";
import { GitModule } from "./modules/git/git.module";
import { GithubModule } from "./modules/github/github.module";
import { HelmModule } from "./modules/helm/helm.module";
import { LocatorModule } from "./modules/locator/locator.module";
import { NxExecutorModule } from "./modules/nx-executor/nx-executor.module";
import { NxModule } from "./modules/nx/nx.module";
import { SupervisorModule } from "./modules/supervisor/supervisor.module";

/**
 * Provides everything a project needs to run child processes: execution, supervision, location, Nx, Nx executors, and the Git, GitHub and Helm commands they share.
 * Exports every module, so an importer gets their services.
 */
@Module({
  exports: [
    ExecutionModule,
    SupervisorModule,
    LocatorModule,
    NxModule,
    NxExecutorModule,
    GitModule,
    GithubModule,
    HelmModule,
  ],
  imports: [
    ExecutionModule,
    SupervisorModule,
    LocatorModule,
    NxModule,
    NxExecutorModule,
    GitModule,
    GithubModule,
    HelmModule,
  ],
})
export class ProcessesModule {}
