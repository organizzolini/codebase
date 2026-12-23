import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { ChangesService } from "./changes.service";
import { ClassificationModule } from "./modules/classification/classification.module";
import { ItemsModule } from "./modules/items/items.module";
import { ProjectsModule } from "./modules/items/modules/projects/projects.module";
import { ProjectMetricsModule } from "./modules/project-metrics/project-metrics.module";
import { SnapshotsModule } from "./modules/snapshots/snapshots.module";

/**
 * Changes module: says what a branch changed.
 */
@Module({
  controllers: [],
  exports: [ChangesService],
  imports: [
    ClassificationModule,
    ConfigurationModule,
    ItemsModule,
    ProjectMetricsModule,
    ProjectsModule,
    SnapshotsModule,
  ],
  providers: [ChangesService],
})
export class ChangesModule {}
