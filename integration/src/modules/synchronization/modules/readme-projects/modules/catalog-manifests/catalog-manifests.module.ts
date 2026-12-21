import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { ReadmeProjectsModule } from "../../readme-projects.module";

import { CatalogManifestsCommand } from "./catalog-manifests.command";
import { CatalogManifestsService } from "./catalog-manifests.service";

/** Provides the catalog-manifests check command. */
@Module({
  controllers: [],
  exports: [CatalogManifestsCommand, CatalogManifestsService],
  imports: [LoggerModule, ReadmeProjectsModule],
  providers: [CatalogManifestsCommand, CatalogManifestsService],
})
export class CatalogManifestsModule {}
