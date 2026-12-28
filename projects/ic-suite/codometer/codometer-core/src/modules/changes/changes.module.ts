import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { SnapshotsModule } from "@codebase/processes";

import { ChangesService } from "./changes.service";
import { BranchMeasurementModule } from "./modules/branch-measurement/branch-measurement.module";
import { BundleSizesModule } from "./modules/bundle-sizes/bundle-sizes.module";
import { ReportLocationsModule } from "./modules/bundle-sizes/modules/report-locations/report-locations.module";
import { ClassificationModule } from "./modules/classification/classification.module";
import { ItemsModule } from "./modules/items/items.module";
import { ProjectMetricsModule } from "./modules/project-metrics/project-metrics.module";
import { ProjectsModule } from "./modules/projects/projects.module";

/**
 * Changes module: says what a branch changed.
 */
@Module({
  controllers: [],
  exports: [ChangesService],
  imports: [
    BranchMeasurementModule,
    BundleSizesModule,
    ClassificationModule,
    ConfigurationModule,
    ItemsModule,
    ProjectMetricsModule,
    ProjectsModule,
    ReportLocationsModule,
    SnapshotsModule,
  ],
  providers: [ChangesService],
})
export class ChangesModule {}
