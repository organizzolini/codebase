import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./deployment.constants";
import { CopyDataModule } from "./modules/helm-releases/modules/cluster-jobs/modules/copy-data/copy-data.module";
import { GrowVolumeModule } from "./modules/helm-releases/modules/cluster-jobs/modules/grow-volume/grow-volume.module";
import { IngestDataModule } from "./modules/helm-releases/modules/cluster-jobs/modules/ingest-data/ingest-data.module";
import { HelmLintModule } from "./modules/helm-releases/modules/helm-lint/helm-lint.module";
import { HelmRenderModule } from "./modules/helm-releases/modules/helm-render/helm-render.module";
import { LandCommitModule } from "./modules/land-commit/land-commit.module";
import { PushImagesModule } from "./modules/push-images/push-images.module";
import { LinkPackagesModule } from "./modules/release-group/modules/link-packages/link-packages.module";
import { PublishPackagesModule } from "./modules/release-group/modules/publish-packages/publish-packages.module";
import { TagCodebaseModule } from "./modules/tag-codebase/tag-codebase.module";
import { TagPackagesModule } from "./modules/tag-packages/tag-packages.module";
import { VersionPackagesModule } from "./modules/version-packages/version-packages.module";

/**
 * Root NestJS application module.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: "configuration/.env",
      isGlobal: true,
      validate: (config: Record<string, unknown>) =>
        environmentSchema.parse(config),
    }),
    DiscoveryModule,
    LoggerModule,
    GrowVolumeModule,
    HelmLintModule,
    HelmRenderModule,
    IngestDataModule,
    LandCommitModule,
    LinkPackagesModule,
    CopyDataModule,
    PublishPackagesModule,
    TagCodebaseModule,
    PushImagesModule,
    TagPackagesModule,
    VersionPackagesModule,
  ],
})
export class MainModule {}
