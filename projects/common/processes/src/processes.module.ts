import { Module } from "@nestjs/common";

import { ExecutionModule } from "./modules/execution/execution.module";
import { GitModule } from "./modules/git/git.module";
import { GithubModule } from "./modules/github/github.module";
import { HelmModule } from "./modules/helm/helm.module";
import { LocatorModule } from "./modules/locator/locator.module";
import { NxExecutorModule } from "./modules/nx/modules/nx-executor/nx-executor.module";
import { NxModule } from "./modules/nx/nx.module";
import { ComparisonDeliveryModule } from "./modules/snapshots/modules/comparison-delivery/comparison-delivery.module";
import { LinksModule } from "./modules/snapshots/modules/links/links.module";
import { ScratchModule } from "./modules/snapshots/modules/scratch/scratch.module";
import { SidesModule } from "./modules/snapshots/modules/sides/sides.module";
import { SnapshotsModule } from "./modules/snapshots/snapshots.module";
import { SupervisorModule } from "./modules/supervisor/supervisor.module";

/**
 * Provides everything a project needs to run child processes: execution, supervision, location, Nx, Nx executors, the Git, GitHub and Helm commands they share, branch snapshots with their links and two-sided runs, and delivery of what they compare.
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
    ComparisonDeliveryModule,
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
    ComparisonDeliveryModule,
  ],
})
export class ProcessesModule {}
