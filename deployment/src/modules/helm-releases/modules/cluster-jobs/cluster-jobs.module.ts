import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { HelmReleasesModule } from "../../helm-releases.module";

import { ClusterJobsService } from "./cluster-jobs.service";

/** Owns starting a project's command line as a Job in the cluster. */
@Module({
  controllers: [],
  exports: [ClusterJobsService],
  imports: [HelmReleasesModule, ProcessesModule],
  providers: [ClusterJobsService],
})
export class ClusterJobsModule {}
