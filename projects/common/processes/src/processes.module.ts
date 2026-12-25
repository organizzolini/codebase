import { Module } from "@nestjs/common";

import { ExecutionModule } from "./modules/execution/execution.module";
import { GitModule } from "./modules/git/git.module";
import { GithubModule } from "./modules/github/github.module";
import { HelmModule } from "./modules/helm/helm.module";
import { LocatorModule } from "./modules/locator/locator.module";
import { NxModule } from "./modules/nx/nx.module";
import { SnapshotsModule } from "./modules/snapshots/snapshots.module";
import { SupervisorModule } from "./modules/supervisor/supervisor.module";

/**
 * Provides everything a project needs to run child processes: execution, supervision, location, Nx, and the Git, GitHub and Helm commands they share, and branch snapshots.
 * Exports every module, so an importer gets their services.
 */
@Module({
  exports: [
    ExecutionModule,
    SupervisorModule,
    LocatorModule,
    NxModule,
    GitModule,
    GithubModule,
    HelmModule,
    SnapshotsModule,
  ],
  imports: [
    ExecutionModule,
    SupervisorModule,
    LocatorModule,
    NxModule,
    GitModule,
    GithubModule,
    HelmModule,
    SnapshotsModule,
  ],
})
export class ProcessesModule {}
