import { Module } from "@nestjs/common";

import { ExecutionModule } from "./modules/execution/execution.module";
import { GitModule } from "./modules/git/git.module";
import { GithubModule } from "./modules/github/github.module";
import { HelmModule } from "./modules/helm/helm.module";
import { LocatorModule } from "./modules/locator/locator.module";
import { ConfigurationInputsModule } from "./modules/nx/modules/configuration-inputs/configuration-inputs.module";
import { ConfigurationSourcesModule } from "./modules/nx/modules/configuration-sources/configuration-sources.module";
import { NxExecutorModule } from "./modules/nx/modules/nx-executor/nx-executor.module";
import { TaskOutputsModule } from "./modules/nx/modules/task-outputs/task-outputs.module";
import { WorkspaceProjectModule } from "./modules/nx/modules/workspace-project/workspace-project.module";
import { NxModule } from "./modules/nx/nx.module";
import { ComparisonDeliveryModule } from "./modules/snapshots/modules/comparison-delivery/comparison-delivery.module";
import { EntriesModule } from "./modules/snapshots/modules/entries/entries.module";
import { FileChangesModule } from "./modules/snapshots/modules/file-changes/file-changes.module";
import { FileMovesModule } from "./modules/snapshots/modules/file-moves/file-moves.module";
import { LinksModule } from "./modules/snapshots/modules/links/links.module";
import { ProjectMovesModule } from "./modules/snapshots/modules/project-moves/project-moves.module";
import { ScratchModule } from "./modules/snapshots/modules/scratch/scratch.module";
import { SidesModule } from "./modules/snapshots/modules/sides/sides.module";
import { SnapshotsModule } from "./modules/snapshots/snapshots.module";
import { SupervisorModule } from "./modules/supervisor/supervisor.module";

/**
 * Provides everything a project needs to run child processes: execution, supervision, location, Nx, Nx executors and plugins, the Git, GitHub and Helm commands they share, branch snapshots with their deletions, links, moves and two-sided runs, and delivery of comparisons.
 * Exports every module, so an importer gets their services.
 */
@Module({
  exports: [
    ExecutionModule,
    SupervisorModule,
    LocatorModule,
    NxModule,
    ConfigurationInputsModule,
    ConfigurationSourcesModule,
    NxExecutorModule,
    TaskOutputsModule,
    WorkspaceProjectModule,
    GitModule,
    GithubModule,
    HelmModule,
    SnapshotsModule,
    FileChangesModule,
    EntriesModule,
    FileMovesModule,
    LinksModule,
    ProjectMovesModule,
    ScratchModule,
    SidesModule,
    ComparisonDeliveryModule,
  ],
  imports: [
    ExecutionModule,
    SupervisorModule,
    LocatorModule,
    NxModule,
    ConfigurationInputsModule,
    ConfigurationSourcesModule,
    NxExecutorModule,
    TaskOutputsModule,
    WorkspaceProjectModule,
    GitModule,
    GithubModule,
    HelmModule,
    SnapshotsModule,
    FileChangesModule,
    EntriesModule,
    FileMovesModule,
    LinksModule,
    ProjectMovesModule,
    ScratchModule,
    SidesModule,
    ComparisonDeliveryModule,
  ],
})
export class ProcessesModule {}
