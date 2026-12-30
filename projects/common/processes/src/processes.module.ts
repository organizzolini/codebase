import { Module } from "@nestjs/common";

import { ExecutionModule } from "./modules/execution/execution.module";
import { GitModule } from "./modules/git/git.module";
import { GithubModule } from "./modules/github/github.module";
import { HelmModule } from "./modules/helm/helm.module";
import { LocatorModule } from "./modules/locator/locator.module";
import { NxExecutorModule } from "./modules/nx/modules/nx-executor/nx-executor.module";
import { NxModule } from "./modules/nx/nx.module";
import { LinksModule } from "./modules/snapshots/modules/links/links.module";
import { ScratchModule } from "./modules/snapshots/modules/scratch/scratch.module";
import { SidesModule } from "./modules/snapshots/modules/sides/sides.module";
import { SnapshotsModule } from "./modules/snapshots/snapshots.module";
import { SupervisorModule } from "./modules/supervisor/supervisor.module";

/**
 * Provides everything a project needs to run child processes: execution, supervision, location, Nx, Nx executors, the Git, GitHub and Helm commands they share, and branch snapshots with their links and two-sided runs.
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
    SnapshotsModule,
    LinksModule,
    ScratchModule,
    SidesModule,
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
    SnapshotsModule,
    LinksModule,
    ScratchModule,
    SidesModule,
  ],
})
export class ProcessesModule {}
