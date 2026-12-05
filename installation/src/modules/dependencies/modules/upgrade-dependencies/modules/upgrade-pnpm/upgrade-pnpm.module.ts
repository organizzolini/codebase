import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { PackageManifestModule } from "../package-manifest/package-manifest.module";

import { UpgradePnpmService } from "./upgrade-pnpm.service";

/** Provides the upgrade of the pnpm version the workspace pins. */
@Module({
  controllers: [],
  exports: [UpgradePnpmService],
  imports: [PackageManifestModule, ProcessesModule],
  providers: [UpgradePnpmService],
})
export class UpgradePnpmModule {}
